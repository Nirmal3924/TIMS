require('dotenv').config();
const { getPrisma } = require('../src/config/db');

async function main() {
  const prisma = getPrisma();
  
  const student = await prisma.student.findFirst();
  console.log('Student columns:', student ? Object.keys(student) : 'No students found');
  
  const attendance = await prisma.attendance.findFirst();
  console.log('Attendance columns:', attendance ? Object.keys(attendance) : 'No attendance found');
}

main().catch(e => {
  console.error('Error:', e);
  process.exit(1);
});
