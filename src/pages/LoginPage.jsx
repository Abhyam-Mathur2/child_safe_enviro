import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";

// ---------------- UI Components ----------------
const Label = ({ htmlFor, children }) => (
  <label htmlFor={htmlFor} className="text-sm font-medium leading-none text-white">
    {children}
  </label>
);

const Input = ({ id, type, placeholder, value, onChange, required }) => (
  <input
    id={id}
    type={type}
    placeholder={placeholder}
    value={value}
    onChange={onChange}
    required={required}
    className="flex h-10 w-full rounded-md border border-white/20 bg-white/10 px-3 py-2 
              text-sm placeholder:text-white/70 text-white focus-visible:ring-1 focus-visible:ring-white"
  />
);

const Button = ({ type, disabled, children, loading }) => (
  <button
    type={type}
    disabled={disabled}
    className="w-full inline-flex items-center justify-center rounded-lg text-sm font-semibold 
              h-11 px-8 bg-gradient-to-r from-teal-500 to-blue-600 text-white shadow-lg 
              hover:from-teal-600 hover:to-blue-700 disabled:opacity-50"
  >
    {loading ? "Processing..." : children}
  </button>
);

// ---------------- LOGIN PAGE ----------------

const LoginPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!email || !password) throw new Error("Enter email and password");

      // --- Firebase Login ---
      await signInWithEmailAndPassword(auth, email, password);

      toast.success("Login successful!");
      navigate("/dashboard");
    } catch (error) {
      console.error("Login Error:", error);
      toast.error(error.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center px-4">
      <video className="absolute inset-0 w-full h-full object-cover z-0"
        src="https://www.pexels.com/download/video/19096561/"
        autoPlay loop muted playsInline />

      <div className="absolute inset-0 bg-gray-900 opacity-60 z-0"></div>

      <div className="w-full max-w-md bg-white/5 backdrop-blur-xl rounded-2xl shadow-2xl p-8 border border-white/20 z-10">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Welcome Back</h1>
          <p className="text-white/80">Sign in to access your health dashboard</p>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} required onChange={(e) => setEmail(e.target.value)} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" value={password} required onChange={(e) => setPassword(e.target.value)} />
          </div>

          <Button type="submit" loading={loading} disabled={loading}>Sign In</Button>
        </form>

        <div className="mt-6 text-center">
          <button onClick={() => navigate("/signup")} className="text-sm text-teal-400 hover:underline">
            Don’t have an account? Sign up
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
