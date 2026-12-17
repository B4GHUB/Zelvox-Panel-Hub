import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Shield, 
  Key, 
  FileText, 
  Settings, 
  Activity, 
  HardDrive, 
  Cpu, 
  Wifi, 
  Plus, 
  Trash2, 
  Copy, 
  QrCode, 
  LogOut, 
  Sun, 
  Moon, 
  CheckCircle2, 
  AlertCircle,
  Zap,
  Lock,
  User,
  Menu,
  X,
  Send,
  ExternalLink
} from 'lucide-react';

interface ConfigUser {
  id: string;
  username: string;
  protocol: 'vless' | 'vmess' | 'trojan' | 'ss';
  trafficLimitGB: number;
  trafficUsedGB: number;
  expireDays: number;
  createdAt: number;
  status: 'active' | 'online' | 'expired' | 'limited' | 'pending' | 'disabled';
  configString: string;
}

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('zelvox_logged_in') === 'true';
  });
  const [loginUser, setLoginUser] = useState('admin');
  const [loginPass, setLoginPass] = useState('admin');
  const [loginError, setLoginError] = useState('');
  
  const [activeTab, setActiveTab] = useState<'dashboard' | 'users' | 'admins' | 'api' | 'templates' | 'settings'>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(true);

  // Config users state with persistence
  const [users, setUsers] = useState<ConfigUser[]>(() => {
    const saved = localStorage.getItem('zelvox_users');
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    return [
      {
        id: '1',
        username: 'zelvox_vip_01',
        protocol: 'vless',
        trafficLimitGB: 50,
        trafficUsedGB: 12.4,
        expireDays: 30,
        createdAt: Date.now() - 86400000 * 5,
        status: 'active',
        configString: 'vless://b40f10c2-e819-4b19-93e1-d3a95d123456@us1.zelvox.net:443?encryption=none&security=tls&sni=us1.zelvox.net&type=tcp#ZELVOX_VIP_01'
      },
      {
        id: '2',
        username: 'zelvox_gamer',
        protocol: 'vmess',
        trafficLimitGB: 100,
        trafficUsedGB: 45.2,
        expireDays: 60,
        createdAt: Date.now() - 86400000 * 12,
        status: 'online',
        configString: 'vmess://eyJ2IjoiMiIsInBzIjoiWkVMVk9YX0dBTUVSIiwiYWRkIjoidXMxLnplbHZveC5uZXQiLCJwb3J0Ijo0NDMsImlkIjoiZDZmMjhlYmUtMjM5Zi00YmY5LTg1ODctN2RjMWM3YzhlZmFiIiwibmV0Ijoid3MiLCJ0eXBlIjoibm9uZSIsImhvc3QiOiJ1czEuemVsdm94Lm5ldCIsInBhdGgiOiIvemVsdm94IiwidGxzIjoidGxzIn0='
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('zelvox_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (isLoggedIn) {
      localStorage.setItem('zelvox_logged_in', 'true');
    } else {
      localStorage.removeItem('zelvox_logged_in');
    }
  }, [isLoggedIn]);

  // Modal for adding user
  const [showAddModal, setShowAddModal] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newProtocol, setNewProtocol] = useState<'vless' | 'vmess' | 'trojan' | 'ss'>('vless');
  const [newTraffic, setNewTraffic] = useState(50);
  const [newExpireDays, setNewExpireDays] = useState(30);
  const [selectedConfig, setSelectedConfig] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToastMsg = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginUser === 'admin' && loginPass === 'admin') {
      setIsLoggedIn(true);
      setLoginError('');
      showToastMsg('با موفقیت به پنل مدیریت ZELVOX وارد شدید.');
    } else {
      setLoginError('نام کاربری یا رمز عبور اشتباه است. (پیش‌فرض: admin / admin)');
    }
  };

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername.trim()) return;

    const uuid = 'zelvox-' + Math.random().toString(36).substring(2, 9) + '-' + Math.random().toString(36).substring(2, 6);
    const domain = 'node1.zelvox.net';
    let cfg = '';
    if (newProtocol === 'vless') {
      cfg = `vless://${uuid}@${domain}:443?encryption=none&security=tls&sni=${domain}&type=tcp#${newUsername}`;
    } else if (newProtocol === 'vmess') {
      const vmessObj = { v: "2", ps: newUsername, add: domain, port: 443, id: uuid, aid: 0, net: "ws", type: "none", host: domain, path: "/zelvox", tls: "tls" };
      cfg = `vmess://${btoa(JSON.stringify(vmessObj))}`;
    } else if (newProtocol === 'trojan') {
      cfg = `trojan://${uuid}@${domain}:443?security=tls&sni=${domain}#${newUsername}`;
    } else {
      cfg = `ss://${btoa('chacha20-ietf-poly1305:' + uuid)}@${domain}:8443#${newUsername}`;
    }

    const newUser: ConfigUser = {
      id: Date.now().toString(),
      username: newUsername.trim(),
      protocol: newProtocol,
      trafficLimitGB: Number(newTraffic),
      trafficUsedGB: 0,
      expireDays: Number(newExpireDays),
      createdAt: Date.now(),
      status: 'active',
      configString: cfg
    };

    setUsers([newUser, ...users]);
    setShowAddModal(false);
    setNewUsername('');
    showToastMsg(`کانفیگ برای کاربر ${newUser.username} با موفقیت ساخته شد.`);
  };

  const deleteUser = (id: string) => {
    setUsers(users.filter(u => u.id !== id));
    showToastMsg('کاربر با موفقیت حذف شد.');
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    showToastMsg('لینک کانفیگ با موفقیت کپی شد.');
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 font-sans antialiased" dir="rtl">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600/20 border border-blue-500/30 text-blue-400 rounded-2xl mb-4 shadow-lg">
              <Zap className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-black tracking-wider text-white">ZELVOX PANEL</h1>
            <p className="text-xs text-slate-400 mt-1">پنل مدیریت پیشرفته کانفیگ و کاربران (نسخه ۵.۶.۰)</p>
          </div>

          {loginError && (
            <div className="mb-4 p-3 bg-rose-950/50 border border-rose-500/40 text-rose-200 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">نام کاربری ادمین</label>
              <div className="relative">
                <span className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-500">
                  <User className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  value={loginUser}
                  onChange={(e) => setLoginUser(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-xl pr-10 pl-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-blue-500"
                  placeholder="admin"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">رمز عبور</label>
              <div className="relative">
                <span className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-500">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-xl pr-10 pl-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-blue-500"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-blue-600/25 transition-all cursor-pointer mt-2"
            >
              ورود به پنل ZELVOX
            </button>
          </form>

          <div className="mt-6 text-center text-[11px] text-slate-500">
            پیش‌فرض ورود: نام کاربری <strong className="text-slate-400">admin</strong> و رمز <strong className="text-slate-400">admin</strong>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-100 text-slate-900'} font-sans antialiased`} dir="rtl">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 left-6 z-50 bg-blue-600 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 text-xs font-semibold animate-bounce">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toast}</span>
        </div>
      )}

      {/* Top Bar */}
      <header className={`${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} border-b sticky top-0 z-30 px-4 py-3 flex items-center justify-between`}>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-xl hover:bg-slate-800/50 text-slate-400 lg:hidden"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-blue-600 text-white rounded-xl flex items-center justify-center font-black shadow-md shadow-blue-600/30">
              Z
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm tracking-wide">ZELVOX</span>
                <span className="text-[10px] px-2 py-0.5 bg-blue-500/20 text-blue-400 font-bold rounded-full">v5.6.0 • به روز است</span>
              </div>
              <p className="text-[10px] text-slate-400">سیستم مدیریت حرفه‌ای کانفیگ</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => setDarkMode(!darkMode)}
            className={`p-2 rounded-xl ${darkMode ? 'bg-slate-800 text-amber-400' : 'bg-slate-200 text-slate-700'} transition-all`}
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button 
            onClick={() => {
              setIsLoggedIn(false);
              localStorage.removeItem('zelvox_logged_in');
            }}
            className="flex items-center gap-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 px-3 py-2 rounded-xl text-xs font-bold transition-all border border-rose-500/20"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">خروج</span>
          </button>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className={`fixed lg:static inset-y-0 right-0 z-40 w-64 ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} border-l p-4 flex flex-col justify-between transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}>
          <div className="space-y-6">
            <div className="lg:hidden flex items-center justify-between pb-4 border-b border-slate-800">
              <span className="font-bold text-sm">منوی مدیریت</span>
              <button onClick={() => setSidebarOpen(false)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2 px-3">پلتفرم</div>
              <nav className="space-y-1">
                {[
                  { id: 'dashboard', label: 'داشبورد', icon: LayoutDashboard },
                  { id: 'users', label: 'کاربران و کانفیگ‌ها', icon: Users },
                  { id: 'admins', label: 'مدیران', icon: Shield },
                  { id: 'api', label: 'کلیدهای API', icon: Key },
                  { id: 'templates', label: 'قالب‌ها', icon: FileText },
                  { id: 'settings', label: 'تنظیمات', icon: Settings },
                ].map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => { setActiveTab(item.id as any); setSidebarOpen(false); }}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                        active 
                          ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25' 
                          : `${darkMode ? 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div>
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2 px-3">جامعه</div>
              <div className="space-y-1">
                <a href="https://t.me/Zelvoxhub" target="_blank" rel="noreferrer" className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold ${darkMode ? 'text-slate-400 hover:bg-slate-800' : 'text-slate-600 hover:bg-slate-100'} transition-all`}>
                  <div className="flex items-center gap-3">
                    <Send className="w-4 h-4 text-blue-400" />
                    <span>کانال تلگرام (Zelvoxhub)</span>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 opacity-50" />
                </a>
              </div>
            </div>
          </div>

          <div className={`pt-4 border-t ${darkMode ? 'border-slate-800' : 'border-slate-200'} flex items-center justify-between text-xs`}>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-slate-400 font-medium">admin</span>
            </div>
            <span className="text-slate-500">ZELVOX</span>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 p-4 lg:p-8 space-y-6 max-w-7xl mx-auto overflow-x-hidden">
          
          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl font-black">داشبورد مدیریت ZELVOX</h1>
                  <p className="text-xs text-slate-400 mt-0.5">وضعیت زنده سرور، مصرف منابع و آمار کل کاربران</p>
                </div>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-4 py-3 rounded-xl shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>ساخت کاربر و کانفیگ جدید</span>
                </button>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className={`${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} border rounded-2xl p-5 shadow-sm space-y-3`}>
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="text-xs font-medium">مصرف پردازنده (CPU)</span>
                    <Cpu className="w-5 h-5 text-blue-400" />
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-2xl font-black">4.5%</span>
                    <span className="text-[11px] text-slate-500">2 هسته</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-blue-500 h-full rounded-full" style={{ width: '4.5%' }}></div>
                  </div>
                </div>

                <div className={`${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} border rounded-2xl p-5 shadow-sm space-y-3`}>
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="text-xs font-medium">مصرف رم (RAM)</span>
                    <HardDrive className="w-5 h-5 text-purple-400" />
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-2xl font-black">0.4 / 2.0 GB</span>
                    <span className="text-[11px] text-purple-400">20.3%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-purple-500 h-full rounded-full" style={{ width: '20.3%' }}></div>
                  </div>
                </div>

                <div className={`${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} border rounded-2xl p-5 shadow-sm space-y-3`}>
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="text-xs font-medium">کل ترافیک مصرفی</span>
                    <Wifi className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-2xl font-black">57.6 GB</span>
                    <span className="text-[11px] text-emerald-400">فعال</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full" style={{ width: '45%' }}></div>
                  </div>
                </div>

                <div className={`${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} border rounded-2xl p-5 shadow-sm space-y-3`}>
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="text-xs font-medium">کاربران فعال</span>
                    <Users className="w-5 h-5 text-amber-400" />
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-2xl font-black">{users.length}</span>
                    <span className="text-[11px] text-amber-400">آنلاین: 2</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-amber-500 h-full rounded-full" style={{ width: '80%' }}></div>
                  </div>
                </div>
              </div>

              {/* Users Status Cards */}
              <div className={`${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} border rounded-2xl p-6 shadow-sm`}>
                <h2 className="text-sm font-bold mb-4 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-blue-400" />
                  <span>وضعیت کاربران و کانفیگ‌ها</span>
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 text-center">
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <div className="text-lg font-black text-blue-400">{users.length}</div>
                    <div className="text-[11px] text-slate-400 mt-1">کل کاربران</div>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <div className="text-lg font-black text-emerald-400">{users.filter(u => u.status === 'active').length}</div>
                    <div className="text-[11px] text-slate-400 mt-1">فعال</div>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <div className="text-lg font-black text-purple-400">2</div>
                    <div className="text-[11px] text-slate-400 mt-1">آنلاین</div>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <div className="text-lg font-black text-rose-400">0</div>
                    <div className="text-[11px] text-slate-400 mt-1">منقضی شده</div>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <div className="text-lg font-black text-amber-400">0</div>
                    <div className="text-[11px] text-slate-400 mt-1">محدود شده</div>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <div className="text-lg font-black text-indigo-400">0</div>
                    <div className="text-[11px] text-slate-400 mt-1">در انتظار</div>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <div className="text-lg font-black text-slate-400">0</div>
                    <div className="text-[11px] text-slate-400 mt-1">غیرفعال</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Users & Configs Tab */}
          {(activeTab === 'users' || activeTab === 'dashboard') && (
            <div className={`${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} border rounded-2xl p-6 shadow-sm space-y-4`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold">لیست کانفیگ‌ها و کاربران</h2>
                  <p className="text-xs text-slate-400">مدیریت حجم، زمان انقضا و لینک‌های سابسکریپشن</p>
                </div>
                {activeTab !== 'dashboard' && (
                  <button
                    onClick={() => setShowAddModal(true)}
                    className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
                  >
                    <Plus className="w-4 h-4" />
                    <span>افزودن کاربر جدید</span>
                  </button>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className={`border-b ${darkMode ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-600'}`}>
                      <th className="pb-3 px-3 font-bold">نام کاربری</th>
                      <th className="pb-3 px-3 font-bold">پروتکل</th>
                      <th className="pb-3 px-3 font-bold">حجم (گیگابایت)</th>
                      <th className="pb-3 px-3 font-bold">مدت انقضا (روز)</th>
                      <th className="pb-3 px-3 font-bold">وضعیت</th>
                      <th className="pb-3 px-3 font-bold text-center">عملیات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-800/30 transition-all">
                        <td className="py-3.5 px-3 font-bold text-slate-200 font-mono">{u.username}</td>
                        <td className="py-3.5 px-3">
                          <span className="px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-400 font-bold uppercase text-[10px] border border-blue-500/20">
                            {u.protocol}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 font-mono">
                          <span className="text-emerald-400">{u.trafficUsedGB} GB</span> / {u.trafficLimitGB} GB
                        </td>
                        <td className="py-3.5 px-3 font-mono text-slate-300">{u.expireDays} روز</td>
                        <td className="py-3.5 px-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            u.status === 'active' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                          }`}>
                            {u.status === 'active' ? 'فعال' : 'آنلاین'}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => copyToClipboard(u.configString)}
                              title="کپی لینک کانفیگ"
                              className="p-2 bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white rounded-xl transition-all"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setSelectedConfig(u.configString)}
                              title="نمایش QR Code"
                              className="p-2 bg-purple-600/20 hover:bg-purple-600 text-purple-400 hover:text-white rounded-xl transition-all"
                            >
                              <QrCode className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => deleteUser(u.id)}
                              title="حذف"
                              className="p-2 bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white rounded-xl transition-all"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Admins Tab */}
          {activeTab === 'admins' && (
            <div className={`${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} border rounded-2xl p-6 shadow-sm space-y-4`}>
              <h2 className="text-base font-bold">مدیران پنل ZELVOX</h2>
              <div className="space-y-3">
                <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between">
                  <div>
                    <div className="font-bold text-sm">admin (مدیر کل ارشد)</div>
                    <div className="text-xs text-slate-400 mt-0.5">دسترسی کامل به تمام سرورها و تنظیمات</div>
                  </div>
                  <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-full text-xs font-bold">فعال</span>
                </div>
              </div>
            </div>
          )}

          {/* API Keys Tab */}
          {activeTab === 'api' && (
            <div className={`${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} border rounded-2xl p-6 shadow-sm space-y-4`}>
              <h2 className="text-base font-bold">کلیدهای دسترسی API</h2>
              <p className="text-xs text-slate-400">جهت اتصال ربات تلگرام یا پنل‌های جانبی به سرور ZELVOX</p>
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl font-mono text-xs text-amber-400 flex items-center justify-between">
                <span>zelvox_api_live_99812736450192837465</span>
                <button onClick={() => copyToClipboard('zelvox_api_live_99812736450192837465')} className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg text-xs">کپی کلید</button>
              </div>
            </div>
          )}

          {/* Templates Tab */}
          {activeTab === 'templates' && (
            <div className={`${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} border rounded-2xl p-6 shadow-sm space-y-4`}>
              <h2 className="text-base font-bold">قالب‌های کانفیگ و سابسکریپشن</h2>
              <p className="text-xs text-slate-400">شخصی‌سازی ظاهر لینک‌های اشتراک کلاینت‌های V2Ray</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-slate-950 border border-blue-500/50 rounded-xl space-y-2">
                  <div className="font-bold text-blue-400 text-sm">قالب پیش‌فرض ZELVOX</div>
                  <p className="text-xs text-slate-400">بهینه‌شده برای Clash, v2rayNG, Shadowrocket</p>
                </div>
              </div>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className={`${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} border rounded-2xl p-6 shadow-sm space-y-4`}>
              <h2 className="text-base font-bold">تنظیمات سیستم ZELVOX</h2>
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-800">
                  <span>نام پنل (غیرقابل تغییر)</span>
                  <input type="text" value="ZELVOX PANEL" disabled className="bg-slate-900 border border-slate-700 px-3 py-1.5 rounded-lg text-slate-400 cursor-not-allowed font-bold" />
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-800">
                  <span>وضعیت بروزرسانی خودکار</span>
                  <span className="text-emerald-400 font-bold">فعال (v5.6.0)</span>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4" dir="rtl">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4 relative">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold flex items-center gap-2">
                <Plus className="w-5 h-5 text-blue-400" />
                <span>ساخت کاربر و کانفیگ جدید ZELVOX</span>
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddUser} className="space-y-4 text-xs">
              <div>
                <label className="block font-medium text-slate-300 mb-1">نام کاربری (Remark)</label>
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="مثال: zelvox_user_02"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-200 font-mono"
                  required
                />
              </div>

              <div>
                <label className="block font-medium text-slate-300 mb-1">پروتکل</label>
                <select
                  value={newProtocol}
                  onChange={(e) => setNewProtocol(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-200"
                >
                  <option value="vless">VLESS</option>
                  <option value="vmess">VMess</option>
                  <option value="trojan">Trojan</option>
                  <option value="ss">Shadowsocks</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-300 mb-1">حجم (گیگابایت)</label>
                  <input
                    type="number"
                    value={newTraffic}
                    onChange={(e) => setNewTraffic(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-200 font-mono"
                    min="1"
                    max="1000"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-300 mb-1">زمان انقضا (روز)</label>
                  <input
                    type="number"
                    value={newExpireDays}
                    onChange={(e) => setNewExpireDays(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-200 font-mono"
                    min="1"
                    max="365"
                  />
                </div>
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-600/25 transition-all cursor-pointer"
                >
                  ایجاد کانفیگ
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-3 rounded-xl transition-all cursor-pointer"
                >
                  انصراف
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {selectedConfig && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4" dir="rtl">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl text-center space-y-4">
            <h3 className="text-base font-bold">QR Code کانفیگ</h3>
            <div className="bg-white p-4 rounded-xl inline-block mx-auto">
              <div className="w-48 h-48 bg-slate-900 flex items-center justify-center text-white text-[10px] font-mono text-center p-2 rounded">
                [QR Code Placeholder for Config]
              </div>
            </div>
            <p className="text-[11px] text-slate-400 break-all font-mono bg-slate-950 p-2.5 rounded-xl border border-slate-800 max-h-24 overflow-y-auto">
              {selectedConfig}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => { copyToClipboard(selectedConfig); setSelectedConfig(null); }}
                className="flex-1 bg-blue-600 text-white font-bold py-2.5 rounded-xl text-xs"
              >
                کپی لینک
              </button>
              <button
                onClick={() => setSelectedConfig(null)}
                className="px-4 bg-slate-800 text-slate-300 font-bold py-2.5 rounded-xl text-xs"
              >
                بستن
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
