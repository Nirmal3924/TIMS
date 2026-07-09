import api from "@/services/api";

const SETTINGS_BASE_PATH = "/settings";

const settingsService = {
  // GET /api/v1/settings
  getSettings: async () => {
    const response = await api.get(SETTINGS_BASE_PATH);
    return response.data?.data || [];
  },

  // PUT /api/v1/settings
  updateSettings: async (settingsData) => {
    const response = await api.put(SETTINGS_BASE_PATH, settingsData);
    return response.data;
  },

  // POST /api/v1/settings/backup
  triggerBackup: async () => {
    const response = await api.post(`${SETTINGS_BASE_PATH}/backup`);
    return response.data;
  }
};

export default settingsService;
