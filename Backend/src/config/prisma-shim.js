const { Op } = require('sequelize');
const models = require('../models');

const isSqlite = models.sequelize?.options?.dialect === 'sqlite';
const likeOp = isSqlite ? Op.like : Op.iLike;

// Helper to convert Prisma query conditions to Sequelize format
function translateWhere(prismaWhere) {
  if (!prismaWhere) return {};
  const sequelizeWhere = {};

  for (const [key, value] of Object.entries(prismaWhere)) {
    if (key === 'OR') {
      sequelizeWhere[Op.or] = value.map(translateWhere);
    } else if (key === 'AND') {
      sequelizeWhere[Op.and] = value.map(translateWhere);
    } else if (key === 'NOT') {
      sequelizeWhere[Op.not] = value.map(translateWhere);
    } else if (value && typeof value === 'object' && !(value instanceof Date)) {
      // Operator mapping
      const fieldOperators = {};
      for (const [op, val] of Object.entries(value)) {
        if (op === 'gte') fieldOperators[Op.gte] = val;
        else if (op === 'lte') fieldOperators[Op.lte] = val;
        else if (op === 'gt') fieldOperators[Op.gt] = val;
        else if (op === 'lt') fieldOperators[Op.lt] = val;
        else if (op === 'in') fieldOperators[Op.in] = val;
        else if (op === 'notIn') fieldOperators[Op.notIn] = val;
        else if (op === 'not') fieldOperators[Op.not] = val;
        else if (op === 'contains') {
          fieldOperators[likeOp] = `%${val}%`;
        } else if (op === 'startsWith') {
          fieldOperators[likeOp] = `${val}%`;
        } else if (op === 'endsWith') {
          fieldOperators[likeOp] = `%${val}`;
        } else if (op === 'mode') {
          // Mode 'insensitive' is handled by like/iLike
        } else if (op === 'has') {
          fieldOperators[Op.contains] = [val];
        } else if (op === 'hasEvery') {
          fieldOperators[Op.contains] = val;
        } else if (op === 'hasSome') {
          fieldOperators[Op.overlap] = val;
        } else {
          // fallback
          fieldOperators[op] = val;
        }
      }
      sequelizeWhere[key] = fieldOperators;
    } else {
      sequelizeWhere[key] = value;
    }
  }

  return sequelizeWhere;
}

// Helper to translate orderBy
function translateOrderBy(orderBy) {
  if (!orderBy) return undefined;
  
  const orderList = Array.isArray(orderBy) ? orderBy : [orderBy];
  const orderArray = [];

  for (const item of orderList) {
    for (const [field, dir] of Object.entries(item)) {
      if (typeof dir === 'object') {
        // Nested ordering e.g., student: { fullName: 'asc' }
        // For simplicity, handle common student/trainer ordering
        const relatedModel = Object.keys(item)[0];
        const nestedField = Object.keys(item[relatedModel])[0];
        const nestedDir = item[relatedModel][nestedField];
        // In Sequelize: [{ model: Student, as: 'student' }, 'fullName', 'ASC']
        const modelName = relatedModel.charAt(0).toUpperCase() + relatedModel.slice(1);
        if (models[modelName]) {
          orderArray.push([{ model: models[modelName], as: relatedModel }, nestedField, nestedDir.toUpperCase()]);
        }
      } else {
        orderArray.push([field, dir.toUpperCase()]);
      }
    }
  }

  return orderArray;
}

// Helper to process select and include for sequelize options
function processSelectAndInclude(options, model) {
  const seqOptions = {};
  
  if (options.include) {
    seqOptions.include = translateInclude(options.include);
  }
  
  if (options.select) {
    const attributes = [];
    const relationsToInclude = {};

    for (const [key, val] of Object.entries(options.select)) {
      if (!val) continue;
      
      const isRelation = typeof val === 'object' || (model && model.associations && model.associations[key] !== undefined);
      if (isRelation) {
        relationsToInclude[key] = val;
      } else {
        attributes.push(key);
      }
    }
    
    if (attributes.length > 0) {
      seqOptions.attributes = attributes;
    }
    
    if (Object.keys(relationsToInclude).length > 0) {
      const translatedIncludes = translateInclude(relationsToInclude);
      if (translatedIncludes) {
        seqOptions.include = (seqOptions.include || []).concat(translatedIncludes);
      }
    }
  }
  
  return seqOptions;
}

// Helper to translate include
function translateInclude(includeOptions) {
  if (!includeOptions) return undefined;
  const includeArray = [];

  for (const [key, val] of Object.entries(includeOptions)) {
    if (!val) continue;

    // Convert relationship name to Model
    let modelName = key.charAt(0).toUpperCase() + key.slice(1);
    let model = models[modelName];
    if (!model) {
      if (modelName.endsWith('ies')) {
        model = models[modelName.slice(0, -3) + 'y'] || models[modelName.slice(0, -3) + 'yProfile'];
      } else if (modelName.endsWith('s')) {
        model = models[modelName.slice(0, -1)];
      }
    }

    if (model) {
      const includeObj = {
        model,
        as: key,
      };

      if (typeof val === 'object') {
        if (val.select) {
          const attributes = [];
          const relationsToInclude = {};
          for (const [k, v] of Object.entries(val.select)) {
            if (!v) continue;
            const isRel = typeof v === 'object' || models[k.charAt(0).toUpperCase() + k.slice(1)] !== undefined;
            if (isRel) {
              relationsToInclude[k] = v;
            } else {
              attributes.push(k);
            }
          }
          includeObj.attributes = attributes;
          if (Object.keys(relationsToInclude).length > 0) {
            const nestedIncludes = translateInclude(relationsToInclude);
            if (nestedIncludes) {
              includeObj.include = (includeObj.include || []).concat(nestedIncludes);
            }
          }
        }
        if (val.include) {
          const nestedIncludes = translateInclude(val.include);
          if (nestedIncludes) {
            includeObj.include = (includeObj.include || []).concat(nestedIncludes);
          }
        }
      }
      includeArray.push(includeObj);
    }
  }

  return includeArray;
}

// Generic Shim for a Sequelize Model mimicking a Prisma delegate
class ModelShim {
  constructor(sequelizeModel, modelName) {
    this.model = sequelizeModel;
    this.modelName = modelName;
  }

  async findMany(options = {}, tx) {
    const selectInclude = processSelectAndInclude(options, this.model);
    const seqOptions = {
      where: translateWhere(options.where),
      order: translateOrderBy(options.orderBy),
      transaction: tx,
      ...selectInclude,
    };

    if (options.take) seqOptions.limit = options.take;
    if (options.skip) seqOptions.offset = options.skip;

    const results = await this.model.findAll(seqOptions);
    return results.map(r => r.toJSON());
  }

  async findUnique(options = {}, tx) {
    const selectInclude = processSelectAndInclude(options, this.model);
    const seqOptions = {
      where: translateWhere(options.where),
      transaction: tx,
      ...selectInclude,
    };

    const result = await this.model.findOne(seqOptions);
    return result ? result.toJSON() : null;
  }

  async findFirst(options = {}, tx) {
    const selectInclude = processSelectAndInclude(options, this.model);
    const seqOptions = {
      where: translateWhere(options.where),
      order: translateOrderBy(options.orderBy),
      transaction: tx,
      ...selectInclude,
    };

    const result = await this.model.findOne(seqOptions);
    return result ? result.toJSON() : null;
  }

  async create(options = {}, tx) {
    const result = await this.model.create(options.data, {
      transaction: tx,
      include: translateInclude(options.include),
    });
    return result.toJSON();
  }

  async update(options = {}, tx) {
    const record = await this.model.findOne({
      where: translateWhere(options.where),
      transaction: tx,
    });
    if (!record) {
      throw new Error(`Record not found for update in model ${this.modelName}`);
    }
    const updated = await record.update(options.data, { transaction: tx });
    return updated.toJSON();
  }

  async delete(options = {}, tx) {
    const record = await this.model.findOne({
      where: translateWhere(options.where),
      transaction: tx,
    });
    if (!record) {
      throw new Error(`Record not found for delete in model ${this.modelName}`);
    }
    const data = record.toJSON();
    await record.destroy({ transaction: tx });
    return data;
  }

  async deleteMany(options = {}, tx) {
    const count = await this.model.destroy({
      where: translateWhere(options.where),
      transaction: tx,
    });
    return { count };
  }

  async updateMany(options = {}, tx) {
    const [count] = await this.model.update(options.data, {
      where: translateWhere(options.where),
      transaction: tx,
    });
    return { count };
  }

  async count(options = {}, tx) {
    const seqOptions = {
      where: translateWhere(options.where),
      transaction: tx,
    };
    if (options.distinct) {
      seqOptions.distinct = true;
      seqOptions.col = Array.isArray(options.distinct) ? options.distinct[0] : options.distinct;
    }
    return await this.model.count(seqOptions);
  }

  async aggregate(options = {}, tx) {
    const seqAttributes = [];
    const resultKeyMap = {};

    const where = translateWhere(options.where);

    if (options._sum) {
      for (const field of Object.keys(options._sum)) {
        const colName = this.model.rawAttributes[field]?.field || field;
        const alias = `sum_${field}`;
        seqAttributes.push([models.sequelize.fn('SUM', models.sequelize.col(colName)), alias]);
        if (!resultKeyMap._sum) resultKeyMap._sum = {};
        resultKeyMap._sum[field] = alias;
      }
    }
    if (options._avg) {
      for (const field of Object.keys(options._avg)) {
        const colName = this.model.rawAttributes[field]?.field || field;
        const alias = `avg_${field}`;
        seqAttributes.push([models.sequelize.fn('AVG', models.sequelize.col(colName)), alias]);
        if (!resultKeyMap._avg) resultKeyMap._avg = {};
        resultKeyMap._avg[field] = alias;
      }
    }
    if (options._min) {
      for (const field of Object.keys(options._min)) {
        const colName = this.model.rawAttributes[field]?.field || field;
        const alias = `min_${field}`;
        seqAttributes.push([models.sequelize.fn('MIN', models.sequelize.col(colName)), alias]);
        if (!resultKeyMap._min) resultKeyMap._min = {};
        resultKeyMap._min[field] = alias;
      }
    }
    if (options._max) {
      for (const field of Object.keys(options._max)) {
        const colName = this.model.rawAttributes[field]?.field || field;
        const alias = `max_${field}`;
        seqAttributes.push([models.sequelize.fn('MAX', models.sequelize.col(colName)), alias]);
        if (!resultKeyMap._max) resultKeyMap._max = {};
        resultKeyMap._max[field] = alias;
      }
    }
    if (options._count) {
      if (typeof options._count === 'object') {
        for (const field of Object.keys(options._count)) {
          const colName = this.model.rawAttributes[field]?.field || field;
          const alias = `count_${field}`;
          seqAttributes.push([models.sequelize.fn('COUNT', models.sequelize.col(colName)), alias]);
          if (!resultKeyMap._count) resultKeyMap._count = {};
          resultKeyMap._count[field] = alias;
        }
      } else {
        const alias = `count_all`;
        seqAttributes.push([models.sequelize.fn('COUNT', models.sequelize.col('*')), alias]);
        resultKeyMap._count = alias;
      }
    }

    if (seqAttributes.length === 0) return {};

    const rawResult = await this.model.findOne({
      attributes: seqAttributes,
      where,
      transaction: tx,
      raw: true,
    }) || {};

    const finalResult = {};
    for (const [topKey, fieldsMap] of Object.entries(resultKeyMap)) {
      if (typeof fieldsMap === 'string') {
        finalResult[topKey] = parseInt(rawResult[fieldsMap] || 0, 10);
      } else {
        finalResult[topKey] = {};
        for (const [field, alias] of Object.entries(fieldsMap)) {
          const val = rawResult[alias];
          finalResult[topKey][field] = val !== null && val !== undefined ? Number(val) : null;
        }
      }
    }

    return finalResult;
  }

  async upsert(options = {}, tx) {
    const flatWhere = {};
    if (options.where) {
      for (const [k, v] of Object.entries(options.where)) {
        if (v && typeof v === 'object' && !(v instanceof Date)) {
          for (const [subK, subV] of Object.entries(v)) {
            flatWhere[subK] = subV;
          }
        } else {
          flatWhere[k] = v;
        }
      }
    }

    const existing = await this.model.findOne({
      where: translateWhere(flatWhere),
      transaction: tx,
    });
    if (existing) {
      const updated = await existing.update(options.update, { transaction: tx });
      return updated.toJSON();
    } else {
      // Flatten identifiers from where
      const createData = { ...options.create };
      if (options.where) {
        for (const [k, v] of Object.entries(options.where)) {
          if (typeof v !== 'object') createData[k] = v;
          else {
            // handle unique compound index keys e.g. studentId_date: { studentId, date }
            for (const [subK, subV] of Object.entries(v)) {
              createData[subK] = subV;
            }
          }
        }
      }
      const created = await this.model.create(createData, { transaction: tx });
      return created.toJSON();
    }
  }

  async groupBy(options = {}, tx) {
    // Basic compatibility shim for repositories using simple groupBy count
    const attributes = [...options.by];
    const group = [...options.by];

    if (options._count) {
      attributes.push([models.sequelize.fn('COUNT', models.sequelize.col('*')), '_count']);
    }

    const results = await this.model.findAll({
      attributes,
      where: translateWhere(options.where),
      group,
      transaction: tx,
      raw: true,
    });

    // Map output to match Prisma shape (e.g. { status: 'PRESENT', _count: 5 })
    return results.map(r => {
      const mapped = { ...r };
      if (r._count !== undefined) {
        mapped._count = parseInt(r._count, 10);
      }
      return mapped;
    });
  }
}

const Prisma = {
  sql(strings, ...values) {
    return {
      type: 'PrismaSql',
      strings,
      values
    };
  },
  empty: {
    type: 'PrismaSql',
    strings: [''],
    values: []
  }
};

function flattenSql(sqlObj, bindParams = []) {
  if (typeof sqlObj === 'string') {
    return sqlObj;
  }
  if (sqlObj && sqlObj.type === 'PrismaSql') {
    let sqlString = '';
    for (let i = 0; i < sqlObj.strings.length; i++) {
      sqlString += sqlObj.strings[i];
      if (i < sqlObj.values.length) {
        const val = sqlObj.values[i];
        if (val && (val.type === 'PrismaSql' || val === Prisma.empty)) {
          sqlString += flattenSql(val, bindParams);
        } else {
          bindParams.push(val);
          sqlString += `$${bindParams.length}`;
        }
      }
    }
    return sqlString;
  }
  return '';
}

// Shim for PrismaClient instance
class PrismaShim {
  constructor() {
    this.sequelize = models.sequelize;

    // Dynamically mount shims for models
    for (const key of Object.keys(models)) {
      if (key === 'sequelize') continue;
      const modelLower = key.charAt(0).toLowerCase() + key.slice(1);
      this[modelLower] = new ModelShim(models[key], key);
    }
  }

  async $connect() {
    await this.sequelize.authenticate();
  }

  async $disconnect() {
    // No-op for pool, or close connection
  }

  async $transaction(arg, options = {}) {
    if (Array.isArray(arg)) {
      // Executing multiple operations sequentially in a single transaction
      const tx = await this.sequelize.transaction();
      try {
        const results = [];
        for (const promiseFn of arg) {
          const res = await promiseFn;
          results.push(res);
        }
        await tx.commit();
        return results;
      } catch (err) {
        await tx.rollback();
        throw err;
      }
    } else if (typeof arg === 'function') {
      // Callback transaction
      return await this.sequelize.transaction(async (tx) => {
        // Return a proxy to this shim that binds the transaction to all operations
        const txBoundShim = new Proxy(this, {
          get: (target, prop) => {
            if (target[prop] instanceof ModelShim) {
              // Create transaction-bound model shim
              const bound = Object.create(target[prop]);
              bound.findMany = (opt) => target[prop].findMany(opt, tx);
              bound.findUnique = (opt) => target[prop].findUnique(opt, tx);
              bound.findFirst = (opt) => target[prop].findFirst(opt, tx);
              bound.create = (opt) => target[prop].create(opt, tx);
              bound.update = (opt) => target[prop].update(opt, tx);
              bound.delete = (opt) => target[prop].delete(opt, tx);
              bound.deleteMany = (opt) => target[prop].deleteMany(opt, tx);
              bound.updateMany = (opt) => target[prop].updateMany(opt, tx);
              bound.count = (opt) => target[prop].count(opt, tx);
              bound.upsert = (opt) => target[prop].upsert(opt, tx);
              bound.groupBy = (opt) => target[prop].groupBy(opt, tx);
              bound.aggregate = (opt) => target[prop].aggregate(opt, tx);
              return bound;
            }
            return target[prop];
          }
        });
        return await arg(txBoundShim);
      });
    }
  }

  async $queryRawUnsafe(query, ...params) {
    const [results] = await this.sequelize.query(query, {
      bind: params,
    });
    return results;
  }

  async $queryRaw(strings, ...values) {
    const bindParams = [];
    const sqlObj = Prisma.sql(strings, ...values);
    const sqlString = flattenSql(sqlObj, bindParams);
    const [results] = await this.sequelize.query(sqlString, {
      bind: bindParams,
    });
    return results;
  }
}

module.exports = { PrismaShim, Prisma };

