import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

const isMock = 
  !supabaseUrl || 
  supabaseUrl.includes('your-project') || 
  !supabaseAnonKey || 
  supabaseAnonKey.includes('your-anon-key');

const generateUUID = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

// ── Mock Supabase Client for Demo Mode ──────────────────────────────────────────
const listeners = new Set();

const mockAuth = {
  async getSession() {
    const sessionStr = localStorage.getItem('mock_session');
    const session = sessionStr ? JSON.parse(sessionStr) : null;
    return { data: { session }, error: null };
  },

  onAuthStateChange(callback) {
    listeners.add(callback);
    
    // Call initial callback with current session asynchronously
    this.getSession().then(({ data: { session } }) => {
      callback('SIGNED_IN', session);
    });

    return {
      data: {
        subscription: {
          unsubscribe() {
            listeners.delete(callback);
          }
        }
      }
    };
  },

  async signUp({ email, password }) {
    const users = JSON.parse(localStorage.getItem('mock_users') || '[]');
    const exists = users.find(u => u.email === email);
    if (exists) {
      return { 
        data: { 
          user: { id: exists.id, email, identities: [] }, 
          session: null 
        }, 
        error: null 
      };
    }

    const newUser = {
      id: generateUUID(),
      email,
      identities: [{ provider: 'email' }]
    };
    users.push({ ...newUser, password });
    localStorage.setItem('mock_users', JSON.stringify(users));

    return {
      data: {
        user: newUser,
        session: null
      },
      error: null
    };
  },

  async signInWithPassword({ email, password }) {
    const users = JSON.parse(localStorage.getItem('mock_users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) {
      throw new Error('Invalid login credentials');
    }

    const session = {
      access_token: 'mock-token',
      token_type: 'bearer',
      expires_in: 3600,
      refresh_token: 'mock-refresh-token',
      user: {
        id: user.id,
        email: user.email
      }
    };

    localStorage.setItem('mock_session', JSON.stringify(session));
    listeners.forEach(cb => cb('SIGNED_IN', session));

    return { data: { user: session.user, session }, error: null };
  },

  async signInWithOAuth({ provider, options }) {
    const session = {
      access_token: 'mock-google-token',
      token_type: 'bearer',
      expires_in: 3600,
      refresh_token: 'mock-google-refresh-token',
      user: {
        id: 'google-user-id',
        email: 'google-user@example.com'
      }
    };

    localStorage.setItem('mock_session', JSON.stringify(session));
    listeners.forEach(cb => cb('SIGNED_IN', session));

    if (options?.redirectTo) {
      window.location.href = options.redirectTo;
    } else {
      window.location.href = window.location.origin + '/dashboard';
    }

    return { data: { provider }, error: null };
  },

  async signOut() {
    localStorage.removeItem('mock_session');
    listeners.forEach(cb => cb('SIGNED_OUT', null));
    return { error: null };
  }
};

class MockQueryBuilder {
  constructor(table) {
    this.table = table;
    this.filters = [];
    this.orderField = null;
    this.orderAscending = true;
    this.isSingle = false;
    this.insertData = null;
    this.isDelete = false;
  }

  select(fields = '*') {
    return this;
  }

  insert(data) {
    this.insertData = data;
    return this;
  }

  delete() {
    this.isDelete = true;
    return this;
  }

  eq(field, value) {
    this.filters.push({ field, value });
    return this;
  }

  order(field, { ascending } = { ascending: true }) {
    this.orderField = field;
    this.orderAscending = ascending;
    return this;
  }

  single() {
    this.isSingle = true;
    return this.execute();
  }

  async execute() {
    let list = JSON.parse(localStorage.getItem(`mock_db_${this.table}`) || '[]');
    
    if (this.insertData) {
      const recordsToInsert = Array.isArray(this.insertData) ? this.insertData : [this.insertData];
      const inserted = recordsToInsert.map(item => {
        const newItem = {
          id: item.id || generateUUID(),
          created_at: item.created_at || new Date().toISOString(),
          ...item
        };
        list.push(newItem);
        return newItem;
      });
      localStorage.setItem(`mock_db_${this.table}`, JSON.stringify(list));
      
      const res = Array.isArray(this.insertData) ? inserted : inserted[0];
      return { data: res, error: null };
    }

    if (this.isDelete) {
      list = list.filter(item => {
        return !this.filters.every(f => item[f.field] === f.value);
      });
      localStorage.setItem(`mock_db_${this.table}`, JSON.stringify(list));
      return { error: null };
    }

    let filtered = list.filter(item => {
      return this.filters.every(f => item[f.field] === f.value);
    });

    if (this.orderField) {
      filtered.sort((a, b) => {
        let valA = a[this.orderField];
        let valB = b[this.orderField];
        if (typeof valA === 'string') {
          return this.orderAscending ? valA.localeCompare(valB) : valB.localeCompare(valA);
        }
        return this.orderAscending ? valA - valB : valB - valA;
      });
    }

    if (this.isSingle) {
      return { data: filtered[0] || null, error: filtered[0] ? null : new Error('Not found') };
    }

    return { data: filtered, error: null };
  }

  then(onfulfilled, onrejected) {
    return this.execute().then(onfulfilled, onrejected);
  }
}

if (isMock) {
  console.warn('ResumeAI is running in DEMO MODE with Mock Supabase Client (LocalStorage-backed) because supabase environment variables are not configured with a live instance.');
}

export const supabase = isMock
  ? {
      auth: mockAuth,
      from(table) {
        return new MockQueryBuilder(table);
      }
    }
  : createClient(supabaseUrl, supabaseAnonKey);

// ── Auth helpers ──────────────────────────────────────────────────────────────

export async function signUp(email, password) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${window.location.origin}/dashboard`
    }
  })
  if (error) throw error
  return data
}

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}

export async function signInWithGoogle() {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin + '/dashboard' }
  })
  if (error) throw error
  return data
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export async function getSession() {
  const { data: { session } } = await supabase.auth.getSession()
  return session
}

// ── Database helpers ──────────────────────────────────────────────────────────

export async function saveAnalysis(userId, filename, analysisResult) {
  const { data, error } = await supabase
    .from('analyses')
    .insert({
      user_id: userId,
      filename,
      ats_score: analysisResult.atsScore,
      overall_score: analysisResult.score,
      result_json: analysisResult,
      created_at: new Date().toISOString()
    })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function getUserAnalyses(userId) {
  const { data, error } = await supabase
    .from('analyses')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

export async function deleteAnalysis(id) {
  const { error } = await supabase
    .from('analyses')
    .delete()
    .eq('id', id)
  if (error) throw error
}
