require('dotenv').config();
const { Submission, Student, Assignment } = require('./src/models');
const { Op } = require('sequelize');

async function check() {
  try {
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
    const recentSubmissions = await Submission.findAll({
      where: {
        submittedAt: {
          [Op.gte]: tenMinutesAgo
        }
      },
      include: [
        { model: Student, as: 'student' },
        { model: Assignment, as: 'assignment' }
      ]
    });

    console.log(`=== Recent Submissions (Last 10 Min): ${recentSubmissions.length} ===`);
    recentSubmissions.forEach(s => {
      console.log(`ID: ${s.id}`);
      console.log(`Assignment: ${s.assignment?.title} (${s.assignmentId})`);
      console.log(`Student: ${s.student?.fullName} (${s.studentId})`);
      console.log(`URL: ${s.submissionUrl}`);
      console.log(`Submitted At: ${s.submittedAt}`);
      console.log('------------------------------------');
    });
  } catch (error) {
    console.error("Error:", error);
  } finally {
    process.exit(0);
  }
}

check();
