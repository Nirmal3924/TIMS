require('dotenv').config();
const projectRepository = require('../src/repositories/project.repository');
const studentRepository = require('../src/repositories/student.repository');

async function test() {
  try {
    console.log('Testing projectRepository.getAllProjects...');
    const allProjects = await projectRepository.getAllProjects(1, 10);
    console.log('Successfully fetched all projects:', allProjects.projects.length);

    const studentId = 'ef09cb74-6b8b-459e-877e-d36945ad8a38';
    console.log(`Testing studentRepository.getMyProjects for student ${studentId}...`);
    const myProjects = await studentRepository.getMyProjects(studentId);
    console.log('Successfully fetched my projects:', myProjects.length);
  } catch (error) {
    console.error('Error during projects test:', error);
  }
}

test();
