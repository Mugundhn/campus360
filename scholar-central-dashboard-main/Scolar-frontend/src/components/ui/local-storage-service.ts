
// This service handles all local storage operations for the Campus360 ERP system
// It provides a simple API for storing and retrieving data from the browser's localStorage

interface StorageOptions {
  expires?: number; // Time in milliseconds
}

class LocalStorageService {
  // Save data to localStorage
  save(key: string, data: any, options: StorageOptions = {}) {
    try {
      const item = {
        data,
        timestamp: Date.now(),
        expires: options.expires ? Date.now() + options.expires : null,
      };
      localStorage.setItem(`campus360_${key}`, JSON.stringify(item));
      return true;
    } catch (error) {
      console.error("Error saving to localStorage:", error);
      return false;
    }
  }

  // Get data from localStorage
  get(key: string) {
    try {
      const itemStr = localStorage.getItem(`campus360_${key}`);
      if (!itemStr) return null;
      
      const item = JSON.parse(itemStr);
      
      // Check if the item has expired
      if (item.expires && Date.now() > item.expires) {
        this.remove(key);
        return null;
      }
      
      return item.data;
    } catch (error) {
      console.error("Error getting data from localStorage:", error);
      return null;
    }
  }

  // Remove data from localStorage
  remove(key: string) {
    try {
      localStorage.removeItem(`campus360_${key}`);
      return true;
    } catch (error) {
      console.error("Error removing from localStorage:", error);
      return false;
    }
  }

  // Clear all Campus360 data from localStorage
  clearAll() {
    try {
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('campus360_')) {
          localStorage.removeItem(key);
        }
      });
      return true;
    } catch (error) {
      console.error("Error clearing localStorage:", error);
      return false;
    }
  }

  // Check if a key exists and is valid
  exists(key: string) {
    const data = this.get(key);
    return data !== null;
  }
}

export const storageService = new LocalStorageService();
