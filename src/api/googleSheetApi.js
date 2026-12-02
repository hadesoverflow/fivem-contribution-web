import { storageClient } from './client';

// 👇 DÁN LINK WEB APP GOOGLE APPS SCRIPT (kết thúc bằng /exec) VÀO ĐÂY ĐỂ MỌI THÀNH VIÊN DÙNG CHUNG:
const DEFAULT_GOOGLE_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycby5Tq33cb-DhdH01HMWR-NEZ3I8SVcTkQyJ3xkcL2S19_I3TwfvfTfiTkAmkuUuXlJx/exec';

const SHEET_URL_STORAGE_KEY = 'fm_google_script_url';
const ENV_SHEET_URL = (import.meta.env.VITE_GOOGLE_SCRIPT_URL || DEFAULT_GOOGLE_SCRIPT_URL || '').trim();

export const googleSheetApi = {
  getScriptUrl() {
    return storageClient.get(SHEET_URL_STORAGE_KEY, '') || ENV_SHEET_URL;
  },

  getEnvScriptUrl() {
    return ENV_SHEET_URL;
  },

  setScriptUrl(url) {
    const clean = String(url || '').trim();
    if (clean) storageClient.set(SHEET_URL_STORAGE_KEY, clean);
    else storageClient.remove(SHEET_URL_STORAGE_KEY);
  },

  isConfigured() {
    const url = this.getScriptUrl();
    return Boolean(url && url.startsWith('https://script.google.com/'));
  },

  async fetchAll(customUrl) {
    const url = (customUrl || this.getScriptUrl()).trim();
    if (!url) throw new Error('Chưa cấu hình URL Google Apps Script');

    const separator = url.includes('?') ? '&' : '?';
    const res = await fetch(`${url}${separator}action=getAll&_t=${Date.now()}`, {
      method: 'GET',
      mode: 'cors',
      credentials: 'omit',
      redirect: 'follow'
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const text = await res.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error('Chưa bật quyền "Bất kỳ ai (Anyone)" trong Triển khai Apps Script');
    }
    if (!data.ok) {
      throw new Error(data.error || 'Google Sheet trả về lỗi');
    }
    return data;
  },

  async postAction(payload, customUrl) {
    const url = (customUrl || this.getScriptUrl()).trim();
    if (!url) return { ok: false, skipped: true };

    const res = await fetch(url, {
      method: 'POST',
      mode: 'cors',
      credentials: 'omit',
      redirect: 'follow',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const text = await res.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error('Chưa bật quyền "Bất kỳ ai (Anyone)" trong Triển khai Apps Script');
    }
    if (!data.ok) {
      throw new Error(data.error || 'Không thể ghi dữ liệu vào Google Sheet');
    }
    return data;
  }
};
