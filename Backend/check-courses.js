const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    const courses = await prisma.course.findMany({
      include: {
        projects: true
      }
    });
    console.log("=== COURSE DATA ===");
    for (const course of courses) {
      console.log(`ID: ${course.id}`);
      console.log(`Name: ${course.name}`);
      console.log(`Category:`, course.category, typeof course.category);
      console.log(`Description:`, course.description);
      console.log(`Modules:`, course.modules);
      console.log(`Projects:`, JSON.stringify(course.projects));
      console.log("------------------------");
    }
  } catch (error) {
    console.error("Error reading database:", error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
