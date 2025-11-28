import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../firebase";
import { doc, setDoc } from "firebase/firestore";

const Label = ({ htmlFor, children }) => (
  <label
    htmlFor={htmlFor}
    className="text-sm font-medium leading-none text-white"
  >
    {children}
  </label>
);

const Input = (props) => (
  <input
    {...props}
    className="flex h-10 w-full rounded-md border border-white/20 bg-white/10 px-3 py-2 
              text-sm placeholder:text-white/70 text-white focus-visible:ring-1 focus-visible:ring-white"
  />
);

const Button = ({ children, loading, ...props }) => (
  <button
    {...props}
    className="w-full inline-flex items-center justify-center rounded-lg text-sm font-semibold 
              h-11 px-8 bg-gradient-to-r from-teal-500 to-blue-600 text-white shadow-lg 
              hover:from-teal-600 hover:to-blue-700 disabled:opacity-50"
  >
    {loading ? "Processing..." : children}
  </button>
);

const SignupPage = () => {
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!firstName || !lastName || !phone || !city || !email || !password) {
        throw new Error("Please fill all fields");
      }

      // 1. Create Firebase Auth User
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      const uid = userCredential.user.uid;

      // 2. Store User Profile in Firestore
      await setDoc(doc(db, "users", uid), {
        firstName,
        lastName,
        phone,
        city,
        email,
        createdAt: new Date(),

        subscriptionActive: false,
        subscriptionStatus: "free",
        subscriptionPlan: null,
        subscriptionStart: null,
        subscriptionExpiry: null,
      });

      localStorage.setItem(
        "userData",
        JSON.stringify({
          firstName,
          lastName,
          phone,
          city,
          email,
          subscriptionActive: false,
          subscriptionStatus: "free",
        })
      );

      toast.success("Account created successfully!");
      navigate("/login");
    } catch (error) {
      console.error(error);
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center px-4">
      <video
        className="absolute inset-0 w-full h-full object-cover z-0"
        src="https://www.pexels.com/download/video/19096561/"
        autoPlay
        loop
        muted
      />
      <div className="absolute inset-0 bg-gray-900 opacity-60 z-0"></div>

      <div className="w-full max-w-xl bg-white/5 backdrop-blur-xl rounded-2xl shadow-2xl p-8 border border-white/20 z-10">
        <h1 className="text-3xl font-bold text-white mb-6">Join HealthPro</h1>

        <form onSubmit={handleAuth} className="space-y-2">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="firstName">First Name</Label>
              <Input
                id="firstName"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="lastName">Last Name</Label>
              <Input
                id="lastName"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              type="tel"
              pattern="[0-9]{8,15}"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>

          <div>
            <Label htmlFor="city">City</Label>
            <Input
              id="city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              required
            />
          </div>

          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <Button type="submit" loading={loading} disabled={loading}>
            Create Account
          </Button>
        </form>

        <div className="text-center mt-4">
          <button
            onClick={() => navigate("/login")}
            className="text-sm text-teal-400 hover:underline"
          >
            Already have an account? Login
          </button>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
