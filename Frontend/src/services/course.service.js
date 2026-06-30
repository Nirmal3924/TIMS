import api from "./api";

class CourseService {
  async getAllCourses() {
    const response = await api.get("/courses");
    return response.data;
  }

  async getCourseById(id) {
    const response = await api.get(`/courses/${id}`);
    return response.data;
  }
}

export default new CourseService();
