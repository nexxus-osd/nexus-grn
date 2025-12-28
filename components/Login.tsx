
import React, { useState } from 'react';
import { 
  Zap, 
  ShieldCheck, 
  Cpu, 
  ArrowRight, 
  Mail, 
  Lock, 
  Bot,
  Fingerprint,
  Loader2,
  User
} from 'lucide-react';
import { supabase } from '../services/supabaseClient';

interface LoginProps {
  onLogin: () => void;
  theme: any;
}

export const Login: React.FC<LoginProps> = ({ onLogin, theme }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: name,
            },
          },
        });
        if (error) throw error;
        alert('Registro exitoso! Por favor verifica tu correo electrónico.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        onLogin();
      }
    } catch (error: any) {
      alert(error.message || 'Error en la autenticación');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen w-full bg-[#0a0c10] flex items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[35%] h-[35%] bg-indigo-600/10 blur-[100px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[35%] h-[35%] bg-fuchsia-600/10 blur-[100px] rounded-full animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full opacity-[0.02] pointer-events-none" 
             style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
      </div>

      <div className="w-full max-w-[880px] grid grid-cols-1 lg:grid-cols-2 bg-slate-900/40 backdrop-blur-3xl rounded-[2.5rem] border border-white/10 shadow-2xl overflow-hidden relative z-10 animate-in fade-in zoom-in-95 duration-500 max-h-[90vh]">
        
        {/* Left Side: Branding & Info */}
        <div className="p-10 lg:p-12 flex flex-col justify-between relative bg-gradient-to-br from-indigo-600/20 to-transparent hidden lg:flex">
          <div>
            <div className="flex items-center gap-2 mb-8">
                  <img src="/logo.png" alt="Nexus Logo" className="w-8 h-8 object-contain" />
              <h1 className="text-xl font-black text-white tracking-tighter uppercase">Nexus <span className="text-indigo-400">GRN</span></h1>
            </div>
            
            <div className="space-y-6">
              <h2 className="text-3xl font-black text-white leading-tight tracking-tighter uppercase">
                {isSignUp ? 'Únete a la' : 'Gestión'} <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-fuchsia-400">Red Neural</span>
              </h2>
              <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-[280px]">
                {isSignUp 
                  ? 'Crea tu identidad digital en el ecosistema más avanzado para la forja de activos.' 
                  : 'Accede al ecosistema avanzado para la forja de activos digitales y control de proyectos.'}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3 group">
              <div className="p-2 bg-white/5 rounded-xl border border-white/10 text-indigo-400">
                <ShieldCheck size={16} />
              </div>
              <div>
                <p className="text-[8px] font-black text-indigo-400 uppercase tracking-widest">Seguridad Nivel 4</p>
                <p className="text-[10px] text-slate-500 font-bold uppercase">Encriptación Nexus</p>
              </div>
            </div>
            <div className="flex items-center gap-3 group">
              <div className="p-2 bg-white/5 rounded-xl border border-white/10 text-fuchsia-400">
                <Cpu size={16} />
              </div>
              <div>
                <p className="text-[8px] font-black text-fuchsia-400 uppercase tracking-widest">Neural Engine</p>
                <p className="text-[10px] text-slate-500 font-bold uppercase">Powered by Gemini 3</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="p-10 lg:p-12 bg-white flex flex-col justify-center">
          <div className="mb-6">
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">
              {isSignUp ? 'Crear Cuenta' : 'Inicializar Sesión'}
            </h3>
            <p className="text-slate-400 text-xs font-medium mt-0.5">
              {isSignUp ? 'Registra tu perfil en el sistema' : 'Ingresa tus credenciales de acceso'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {isSignUp && (
              <div className="space-y-1.5 animate-in slide-in-from-top-2 duration-300">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Nombre Completo</label>
                <div className="relative group">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500" size={16} />
                  <input 
                    type="text" 
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Tu nombre de arquitecto"
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl pl-10 pr-4 py-2.5 text-xs font-bold outline-none focus:border-indigo-400 focus:bg-white transition-all"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Identificador</label>
              <div className="relative group">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500" size={16} />
                <input 
                  type="email" 
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="usuario@nexus.ai"
                  className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl pl-10 pr-4 py-2.5 text-xs font-bold outline-none focus:border-indigo-400 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-end px-1">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Clave</label>
                {!isSignUp && <button type="button" className="text-[8px] font-black text-indigo-600 uppercase hover:underline">Recuperar</button>}
              </div>
              <div className="relative group">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500" size={16} />
                <input 
                  type="password" 
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl pl-10 pr-4 py-2.5 text-xs font-bold outline-none focus:border-indigo-400 focus:bg-white transition-all"
                />
              </div>
            </div>

            <button 
              disabled={isLoading}
              className="w-full mt-2 py-4 bg-slate-900 text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl hover:bg-black transition-all flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Sincronizando...
                </>
              ) : (
                <>
                  {isSignUp ? 'Finalizar Registro' : 'Entrar al Sistema'} <ArrowRight size={14} />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 flex flex-col gap-3">
            <div className="text-center">
              <button 
                onClick={() => setIsSignUp(!isSignUp)}
                className="text-[9px] font-black text-indigo-600 uppercase tracking-widest hover:underline"
              >
                {isSignUp ? '¿Ya tienes cuenta? Inicia sesión' : '¿No tienes cuenta? Regístrate aquí'}
              </button>
            </div>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-slate-100"></div>
              <span className="flex-shrink mx-3 text-[8px] font-black text-slate-300 uppercase tracking-widest">Acceso Rápido</span>
              <div className="flex-grow border-t border-slate-100"></div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button className="flex items-center justify-center gap-2 py-2.5 border-2 border-slate-100 rounded-xl hover:bg-slate-50 transition-all group">
                <Bot size={14} className="text-indigo-600" />
                <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Nexus IA</span>
              </button>
              <button className="flex items-center justify-center gap-2 py-2.5 border-2 border-slate-100 rounded-xl hover:bg-slate-50 transition-all group">
                <Fingerprint size={14} className="text-slate-400" />
                <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Biometría</span>
              </button>
            </div>
          </div>

          <p className="mt-6 text-center text-[8px] font-bold text-slate-300 uppercase tracking-widest">
            © 2025 NEXUS SYSTEM ARCHITECTURE • V4.0.2
          </p>
        </div>
      </div>
    </div>
  );
};

