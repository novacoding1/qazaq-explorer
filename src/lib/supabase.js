import { createClient } from '@supabase/supabase-js';
import { kazakhstanData } from '../data/kazakhstanData';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isRealSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey);

let realSupabase = null;
if (isRealSupabaseConfigured) {
  try {
    realSupabase = createClient(supabaseUrl, supabaseAnonKey);
  } catch (err) {
    console.warn("Failed to initialize real Supabase client:", err);
  }
}

// ----------------------------------------------------
// FULL MOCK SUPABASE ENGINE FALLBACK
// ----------------------------------------------------
// Emulates select, insert, delete, and upsert using local storage and default datasets

// Populate LocalStorage database if empty
const initMockDB = () => {
  if (!localStorage.getItem('qazaq_explorer_regions')) {
    localStorage.setItem('qazaq_explorer_regions', JSON.stringify(kazakhstanData.regions));
  }
  if (!localStorage.getItem('qazaq_explorer_cities')) {
    localStorage.setItem('qazaq_explorer_cities', JSON.stringify(Object.values(kazakhstanData.cities)));
  }
  if (!localStorage.getItem('qazaq_explorer_favorites')) {
    localStorage.setItem('qazaq_explorer_favorites', JSON.stringify([]));
  }
};
initMockDB();

class MockQueryBuilder {
  constructor(table) {
    this.table = table;
    this.filters = [];
    this.isSingle = false;
  }

  select(columns = '*') {
    return this; // Chainable
  }

  eq(column, value) {
    this.filters.push({ column, value, type: 'eq' });
    return this;
  }

  single() {
    this.isSingle = true;
    return this;
  }

  async then(onfulfilled) {
    try {
      const data = await this.execute();
      return onfulfilled({ data, error: null });
    } catch (err) {
      return onfulfilled({ data: null, error: err });
    }
  }

  async execute() {
    let list = [];
    
    // Map tables to localStorage
    if (this.table === 'regions') {
      list = JSON.parse(localStorage.getItem('qazaq_explorer_regions') || '[]');
    } else if (this.table === 'cities') {
      list = JSON.parse(localStorage.getItem('qazaq_explorer_cities') || '[]');
    } else if (this.table === 'favorites') {
      list = JSON.parse(localStorage.getItem('qazaq_explorer_favorites') || '[]');
    } else if (this.table === 'attractions') {
      // Extract all attractions from all cities
      const cities = JSON.parse(localStorage.getItem('qazaq_explorer_cities') || '[]');
      list = cities.flatMap(city => (city.attractions || []).map(a => ({ ...a, cityId: city.id })));
    } else {
      list = [];
    }

    // Apply filters
    this.filters.forEach(filter => {
      if (filter.type === 'eq') {
        list = list.filter(item => item[filter.column] === filter.value);
      }
    });

    if (this.isSingle) {
      return list.length > 0 ? list[0] : null;
    }

    return list;
  }

  // Insert Mock
  async insert(newData) {
    const list = JSON.parse(localStorage.getItem(`qazaq_explorer_${this.table}`) || '[]');
    const itemsToInsert = Array.isArray(newData) ? newData : [newData];
    
    const formatted = itemsToInsert.map(item => ({
      id: item.id || Math.random().toString(36).substr(2, 9),
      created_at: new Date().toISOString(),
      ...item
    }));

    const updated = [...list, ...formatted];
    localStorage.setItem(`qazaq_explorer_${this.table}`, JSON.stringify(updated));

    // If inserted a city, we need to make sure the matching region gets its count incremented
    if (this.table === 'cities') {
      const regions = JSON.parse(localStorage.getItem('qazaq_explorer_regions') || '[]');
      formatted.forEach(city => {
        const reg = regions.find(r => r.id === city.regionId);
        if (reg) {
          reg.sightCount = (reg.sightCount || 0) + (city.attractions?.length || 0);
          if (!reg.cities.includes(city.id)) {
            reg.cities.push(city.id);
          }
        }
      });
      localStorage.setItem('qazaq_explorer_regions', JSON.stringify(regions));
    }

    return { data: formatted, error: null };
  }

  // Delete Mock
  async delete() {
    return {
      eq: (column, value) => {
        const list = JSON.parse(localStorage.getItem(`qazaq_explorer_${this.table}`) || '[]');
        const updated = list.filter(item => item[column] !== value);
        localStorage.setItem(`qazaq_explorer_${this.table}`, JSON.stringify(updated));
        
        // If a city is deleted, update matching region as well
        if (this.table === 'cities') {
          const regions = JSON.parse(localStorage.getItem('qazaq_explorer_regions') || '[]');
          regions.forEach(reg => {
            reg.cities = reg.cities.filter(cId => cId !== value);
          });
          localStorage.setItem('qazaq_explorer_regions', JSON.stringify(regions));
        }

        return Promise.resolve({ data: { success: true }, error: null });
      }
    };
  }
}

const mockSupabase = {
  from: (table) => new MockQueryBuilder(table),
  auth: {
    getSession: () => Promise.resolve({ data: { session: JSON.parse(localStorage.getItem('qazaq_explorer_session') || 'null') }, error: null }),
    signInWithPassword: ({ email, password }) => {
      if (email && password) {
        const user = { id: 'mock-user-123', email, name: email.split('@')[0] };
        const session = { user, access_token: 'mock-token-abc-123' };
        localStorage.setItem('qazaq_explorer_session', JSON.stringify(session));
        return Promise.resolve({ data: { user, session }, error: null });
      }
      return Promise.resolve({ data: null, error: { message: "Invalid email or password" } });
    },
    signUp: ({ email, password }) => {
      if (email && password) {
        const user = { id: 'mock-user-123', email, name: email.split('@')[0] };
        const session = { user, access_token: 'mock-token-abc-123' };
        localStorage.setItem('qazaq_explorer_session', JSON.stringify(session));
        return Promise.resolve({ data: { user, session }, error: null });
      }
      return Promise.resolve({ data: null, error: { message: "Failed registration" } });
    },
    signOut: () => {
      localStorage.removeItem('qazaq_explorer_session');
      return Promise.resolve({ error: null });
    },
    onAuthStateChange: (callback) => {
      // Simulate listener trigger
      const session = JSON.parse(localStorage.getItem('qazaq_explorer_session') || 'null');
      callback(session ? 'SIGNED_IN' : 'SIGNED_OUT', session);
      return { data: { subscription: { unsubscribe: () => {} } } };
    }
  }
};

export const supabase = isRealSupabaseConfigured ? realSupabase : mockSupabase;
export default supabase;
