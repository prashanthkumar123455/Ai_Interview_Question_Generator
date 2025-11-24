import React from "react";
import { getProviders, signIn } from "next-auth/react";
import Layout from "@/components/layout/Layout";

export default function SignIn({ providers }: any) {
  return (
    <Layout title="Sign in - AI Interview Generator">
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="bg-white max-w-md w-full p-8 rounded-2xl border shadow-sm">
          <h1 className="text-2xl font-bold mb-2 text-gray-900">Sign in</h1>
          <p className="text-gray-600 mb-6">Use your Google account to continue.</p>

          {Object.values(providers || {}).map((provider: any) => (
            <div key={provider.name} className="mb-3">
              <button
                onClick={() => signIn(provider.id, { callbackUrl: "/" })}
                className="w-full flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
              >
                <span>Sign in with {provider.name}</span>
              </button>
            </div>
          ))}

          <p className="mt-6 text-xs text-gray-500">
            By continuing, you agree to our Terms and acknowledge our Privacy Policy.
          </p>
        </div>
      </div>
    </Layout>
  );
}

SignIn.getInitialProps = async () => {
  const providers = await getProviders();
  return { providers };
};