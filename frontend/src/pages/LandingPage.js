import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Users, BarChart3, Target, LogIn, UserPlus } from "lucide-react";

export default function LandingPage() {
  const navigate = useNavigate();
  const { currentUser, firebaseConfigured } = useAuth();

  // Redirect logged-in users to dashboard
  useEffect(() => {
    if (firebaseConfigured && currentUser) {
      navigate("/dashboard");
    }
  }, [currentUser, firebaseConfigured, navigate]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Soft background accent */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/40 via-white to-blue-50/30 -z-10"></div>
      <div className="absolute top-20 right-20 w-96 h-96 bg-indigo-100/20 rounded-full blur-3xl -z-10"></div>
      <div className="absolute bottom-20 left-20 w-80 h-80 bg-purple-100/20 rounded-full blur-3xl -z-10"></div>

      {/* Logo - subtle offset for asymmetry */}
      <div className="text-center mb-20 mt-8">
        <h1 className="text-6xl md:text-7xl font-bold text-indigo-950 mb-4 tracking-tight" data-testid="app-logo">
          Neuron Spark
        </h1>
        <div className="w-20 h-0.5 bg-indigo-600 mx-auto"></div>
      </div>

      {/* Hero Section - slight offset for rhythm */}
      <div className="max-w-4xl mb-20 px-4">
        <h2 
          className="text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 mb-6 leading-[1.1] tracking-tight text-center" 
          data-testid="landing-title"
        >
          Çalışma programın,
          <br />
          <span className="text-indigo-600">senin kontrolünde.</span>
        </h2>
        <p 
          className="text-lg md:text-xl text-gray-600 mb-14 leading-relaxed text-center max-w-2xl mx-auto font-normal" 
          data-testid="landing-subtitle"
        >
          Ne çalışacağını düşünmek yerine, çalışmaya odaklan. 
          Hedeflerini belirle, ilerlemeni takip et, başarıya ulaş.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Button
            size="lg"
            className="group w-full sm:w-auto text-base px-8 py-6 bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm hover:shadow-md transition-all duration-300 font-medium"
            onClick={() => navigate("/register")}
            data-testid="btn-register"
          >
            <UserPlus className="mr-2 h-5 w-5 group-hover:scale-110 transition-transform" />
            Aramıza Katıl
          </Button>
          
          <Button
            size="lg"
            variant="outline"
            className="group w-full sm:w-auto text-base px-8 py-6 border border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-all duration-300 font-medium"
            onClick={() => navigate("/login")}
            data-testid="btn-login"
          >
            <LogIn className="mr-2 h-5 w-5 group-hover:scale-110 transition-transform" />
            Giriş Yap
          </Button>
        </div>
      </div>

      {/* Features - asymmetric spacing */}
      <div className="grid md:grid-cols-3 gap-6 max-w-5xl mt-8 px-4">
        <div 
          className="group p-8 bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200/60 hover:border-indigo-200 transition-all duration-300 hover:-translate-y-1" 
          data-testid="feature-card-program"
        >
          <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center mb-5 group-hover:bg-indigo-200 transition-colors">
            <Target className="w-6 h-6 text-indigo-600" />
          </div>
          <h3 className="font-semibold text-lg mb-2 text-gray-900">Kişisel Program</h3>
          <p className="text-gray-600 text-sm leading-relaxed">
            Hedeflerine uygun, kişiye özel çalışma programı oluştur.
          </p>
        </div>

        <div 
          className="group p-8 bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200/60 hover:border-indigo-200 transition-all duration-300 hover:-translate-y-1" 
          data-testid="feature-card-rooms"
        >
          <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center mb-5 group-hover:bg-indigo-200 transition-colors">
            <Users className="w-6 h-6 text-indigo-600" />
          </div>
          <h3 className="font-semibold text-lg mb-2 text-gray-900">Online Odalar</h3>
          <p className="text-gray-600 text-sm leading-relaxed">
            Arkadaşlarınla online odalarda birlikte çalış, motive ol.
          </p>
        </div>

        <div 
          className="group p-8 bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200/60 hover:border-indigo-200 transition-all duration-300 hover:-translate-y-1" 
          data-testid="feature-card-track"
        >
          <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center mb-5 group-hover:bg-indigo-200 transition-colors">
            <BarChart3 className="w-6 h-6 text-indigo-600" />
          </div>
          <h3 className="font-semibold text-lg mb-2 text-gray-900">İlerleme Takibi</h3>
          <p className="text-gray-600 text-sm leading-relaxed">
            Günlük hedeflerini takip et, başarılarını görselleştir.
          </p>
        </div>
      </div>
    </div>
  );
}