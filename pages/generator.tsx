import React from "react";
import Layout from "@/components/layout/Layout";
import QuestionGenerator from "@/components/generator/QuestionGenerator";

export default function GeneratorPage() {
  return (
    <Layout title="Generator - AI Interview Generator">
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <QuestionGenerator />
        </div>
      </div>
    </Layout>
  );
}