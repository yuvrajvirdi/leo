"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import Link from "next/link";

export function Login() {
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const router = useRouter();

  const handleGoogleLogin = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) throw error;
    } catch (error) {
      console.error("Error signing in with Google:", error);
    }
  };

  const handleGithubLogin = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'github',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) throw error;
    } catch (error) {
      console.error("Error signing in with GitHub:", error);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
  
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          shouldCreateUser: true,
        },
      });
  
      if (error) throw error;
      
      setCodeSent(true);
      
      setTimeout(() => {
        alert("Check your email for the login code!");
      }, 100);
  
    } catch (error: any) {
      console.error("Error sending code:", error.message);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    console.log('Starting OTP verification...');

    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email,
        token: code,
        type: 'email',
      });
      console.log('OTP verification response:', { data, error });

      if (error) throw error;

      if (data?.session) {
        console.log('Session received, redirecting...');
        // Session is now stored in cookies
        router.push('/dashboard');
      } else {
        throw new Error('No session returned');
      }
    } catch (error: any) {
      console.error("Error verifying code:", error.message);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
   
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-[320px] space-y-6">
          <h1 className="text-2xl font-medium text-center text-white mb-6">
            Welcome to LLM SEO
          </h1>

          <Button 
            variant="default" 
            className="w-full h-12 "
            onClick={handleGoogleLogin}
          >
            Continue with Google
          </Button>

          <Button 
            variant="default" 
            className="w-full h-12"
            onClick={handleGithubLogin}
          >
            Continue with GitHub
          </Button>

          <AnimatePresence mode="wait">
            {!showEmailForm ? (
              <motion.div
                key="email-button"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
                className="w-full"
              >
                <Button 
                  variant="outline" 
                  className="w-full h-12 bg-white/5 border-white/10 text-white hover:bg-white/10"
                  onClick={() => setShowEmailForm(true)}
                >
                  Continue with email
                </Button>
              </motion.div>
            ) : (
              <motion.form
                onSubmit={codeSent ? handleVerifyCode : handleEmailSubmit}
                key="email-form"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
                className="w-full space-y-4"
              >
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-white">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="w-full h-12 bg-white/5 border-white/10 text-white placeholder:text-white/40"
                    disabled={codeSent}
                  />
                </div>

                {!codeSent ? (
                  <Button 
                    type="submit"
                    variant="outline"
                    className="w-full h-12 bg-white/5 border-white/10 text-white hover:bg-white/10"
                    disabled={loading}
                  >
                    {loading ? "Sending code..." : "Send code"}
                  </Button>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full space-y-4"
                  >
                    <div className="space-y-2">
                      <Label htmlFor="code" className="text-white">Enter Code</Label>
                      <Input
                        id="code"
                        type="text"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        placeholder="Enter the code sent to your email"
                        className="w-full h-12 bg-white/5 border-white/10 text-white placeholder:text-white/40"
                      />
                    </div>
                    <Button 
                      type="submit"
                      variant="outline"
                      className="w-full h-12 bg-white/5 border-white/10 text-white hover:bg-white/10"
                      disabled={loading}
                    >
                      {loading ? "Verifying..." : "Verify Code"}
                    </Button>
                  </motion.div>
                )}

                <Button 
                  type="button"
                  variant="ghost" 
                  className="w-full text-white/60 hover:text-white hover:bg-transparent"
                  onClick={() => {
                    setShowEmailForm(false);
                    setCodeSent(false);
                    setCode("");
                  }}
                >
                  Cancel
                </Button>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Add Terms and Privacy Notice */}
          <div className="text-center text-sm text-white/60">
            By continuing, you agree to our{' '}
            <Link href="/terms" className="underline hover:text-white">
              Terms of Service
            </Link>
            {' '}and{' '}
            <Link href="/privacy" className="underline hover:text-white">
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
   
  );
}
