const feeRepository = require('../repositories/fee.repository');
const AppError = require('../utils/AppError');

class FeeController {
	async getFeeStats(req, res, next) {
		try {
			const result = await feeRepository.getFeeStats();
			res.status(200).json(result);
		} catch (error) {
			next(error);
		}
	}

	async getOverdueFees(req, res, next) {
		try {
			const result = await feeRepository.getOverdueFees();
			res.status(200).json(result);
		} catch (error) {
			next(error);
		}
	}

	async getAllFees(req, res, next) {
		try {
			const { page = 1, limit = 10, search = '', status = '', studentId = '' } = req.query;
			const result = await feeRepository.getAllFees({
				page: Number(page),
				limit: Number(limit),
				search,
				status,
				studentId,
			});
			res.status(200).json(result);
		} catch (error) {
			next(error);
		}
	}

	async getFeesByStudentId(req, res, next) {
		try {
			const { studentId } = req.params;
			const { status = '' } = req.query;
			const result = await feeRepository.getFeesByStudentId(studentId, status);
			res.status(200).json(result);
		} catch (error) {
			next(error);
		}
	}

	async getPendingFeesByStudentId(req, res, next) {
		try {
			const { studentId } = req.params;
			const result = await feeRepository.getPendingFeesByStudentId(studentId);
			res.status(200).json(result);
		} catch (error) {
			next(error);
		}
	}

	async getFeeByReceiptNumber(req, res, next) {
		try {
			const { receiptNumber } = req.params;
			const result = await feeRepository.getFeeByReceiptNumber(receiptNumber);

			if (!result) {
				throw new AppError('Fee record not found', 404);
			}

			res.status(200).json(result);
		} catch (error) {
			next(error);
		}
	}

	async getFeeById(req, res, next) {
		try {
			const { id } = req.params;
			const result = await feeRepository.getFeeById(id);

			if (!result) {
				throw new AppError('Fee record not found', 404);
			}

			res.status(200).json(result);
		} catch (error) {
			next(error);
		}
	}

	async createFee(req, res, next) {
		try {
			const result = await feeRepository.createFee(req.body);
			res.status(201).json(result);
		} catch (error) {
			next(error);
		}
	}

	async recordPayment(req, res, next) {
		try {
			const { id } = req.params;
			const { paymentAmount, ...paymentData } = req.body;

			if (paymentAmount === undefined || paymentAmount === null) {
				throw new AppError('paymentAmount is required', 400);
			}

			const result = await feeRepository.recordPayment(id, Number(paymentAmount), paymentData);
			res.status(200).json(result);
		} catch (error) {
			next(error);
		}
	}

	async updateFee(req, res, next) {
		try {
			const { id } = req.params;
			const result = await feeRepository.updateFee(id, req.body);
			res.status(200).json(result);
		} catch (error) {
			next(error);
		}
	}

	async adjustFeeAmount(req, res, next) {
		try {
			const { id } = req.params;
			const { amount } = req.body;

			if (amount === undefined || amount === null) {
				throw new AppError('amount is required', 400);
			}

			const result = await feeRepository.adjustFeeAmount(id, Number(amount));
			res.status(200).json(result);
		} catch (error) {
			next(error);
		}
	}

	async deleteFee(req, res, next) {
		try {
			const { id } = req.params;
			const result = await feeRepository.deleteFee(id);
			res.status(200).json(result);
		} catch (error) {
			next(error);
		}
	}
}

module.exports = new FeeController();
