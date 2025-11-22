
import { Personnel, LeaveRequest, Holiday } from '../types';

// **************************************************************************
// ⚠️ สำคัญ: นำ Web App URL ที่ได้จากการ Deploy Google Apps Script มาวางตรงนี้
// **************************************************************************
const SCRIPT_URL: string = 'https://script.google.com/macros/s/AKfycbzmzCTCZaUDFIzZjfHHdudHl502MwVPy7dChDksEU0aq49sgHcnFLfYa9PZpUa3r7E5RA/exec';

interface AppData {
  personnel: Personnel[];
  leaveRequests: LeaveRequest[];
  customHolidays: Holiday[];
}

export const api = {
  // Load all data from Sheets
  loadAllData: async (): Promise<AppData | null> => {
    if (SCRIPT_URL === 'https://script.google.com/macros/s/AKfycbzmzCTCZaUDFIzZjfHHdudHl502MwVPy7dChDksEU0aq49sgHcnFLfYa9PZpUa3r7E5RA/exec' || !SCRIPT_URL) {
        console.warn("Google Sheets API URL not set.");
        return null;
    }

    try {
      const response = await fetch(SCRIPT_URL);
      const data = await response.json();
      return {
        personnel: data.personnel || [],
        leaveRequests: data.leaveRequests || [],
        customHolidays: data.customHolidays || [],
      };
    } catch (error) {
      console.error("Error loading data from Google Sheets:", error);
      return null;
    }
  },

  // Save Personnel
  savePersonnel: async (items: Personnel[]) => {
    if (!SCRIPT_URL || SCRIPT_URL.includes('PASTE_YOUR')) return;
    try {
      await fetch(SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors', // 'no-cors' is required for Google Apps Script Web Apps simple triggers
        headers: {
          'Content-Type': 'text/plain',
        },
        body: JSON.stringify({ type: 'personnel', items }),
      });
    } catch (error) {
      console.error("Error saving personnel:", error);
    }
  },

  // Save Leave Requests
  saveLeaveRequests: async (items: LeaveRequest[]) => {
    if (!SCRIPT_URL || SCRIPT_URL.includes('PASTE_YOUR')) return;
    try {
      await fetch(SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'text/plain',
        },
        body: JSON.stringify({ type: 'leaves', items }),
      });
    } catch (error) {
      console.error("Error saving leaves:", error);
    }
  },

  // Save Holidays
  saveHolidays: async (items: Holiday[]) => {
    if (!SCRIPT_URL || SCRIPT_URL.includes('PASTE_YOUR')) return;
    try {
      await fetch(SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'text/plain',
        },
        body: JSON.stringify({ type: 'holidays', items }),
      });
    } catch (error) {
      console.error("Error saving holidays:", error);
    }
  }
};
