import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AdSlot } from './components/AdSlot';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { AboutPage } from './pages/AboutPage';
import { AllToolsPage } from './pages/AllToolsPage';
import { ApkBuildDetailPage } from './pages/apk/ApkBuildDetailPage';
import { ApkBuilderHomePage } from './pages/apk/ApkBuilderHomePage';
import { ApkDocsPage } from './pages/apk/ApkDocsPage';
import { ApkNewProjectPage } from './pages/apk/ApkNewProjectPage';
import { ApkProjectDetailPage } from './pages/apk/ApkProjectDetailPage';
import { ApkProjectsPage } from './pages/apk/ApkProjectsPage';
import { CategoryPage } from './pages/CategoryPage';
import { ContactPage } from './pages/ContactPage';
import { DisclaimerPage } from './pages/DisclaimerPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PdfToolsPage } from './pages/PdfToolsPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsPage } from './pages/TermsPage';
import { AgeCalculatorPage } from './pages/tools/AgeCalculatorPage';
import { Base64ToolPage } from './pages/tools/Base64ToolPage';
import { BmiCalculatorPage } from './pages/tools/BmiCalculatorPage';
import { CaseConverterPage } from './pages/tools/CaseConverterPage';
import { ColorPickerPage } from './pages/tools/ColorPickerPage';
import { ImageCompressorPage } from './pages/tools/ImageCompressorPage';
import { ImageFormatConverterPage } from './pages/tools/ImageFormatConverterPage';
import { ImageResizerPage } from './pages/tools/ImageResizerPage';
import { JsonFormatterPage } from './pages/tools/JsonFormatterPage';
import { PasswordGeneratorPage } from './pages/tools/PasswordGeneratorPage';
import { PercentageCalculatorPage } from './pages/tools/PercentageCalculatorPage';
import { QrCodeGeneratorPage } from './pages/tools/QrCodeGeneratorPage';
import { TextReverserPage } from './pages/tools/TextReverserPage';
import { UnitConverterPage } from './pages/tools/UnitConverterPage';
import { WordCounterPage } from './pages/tools/WordCounterPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <ThemeProvider>
            <ScrollToTop />
            <div className="flex min-h-screen flex-col bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
              <Header />
              <main className="flex-1">
                <div className="mx-auto max-w-7xl px-4 pt-2 sm:px-6 lg:px-8">
                  <AdSlot slotId="site-top" />
                </div>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/all-tools" element={<AllToolsPage />} />

                  {/* Category Hubs */}
                  <Route path="/image-tools" element={<CategoryPage categoryId="image" />} />
                  <Route path="/text-tools" element={<CategoryPage categoryId="text" />} />
                  <Route path="/calculators" element={<CategoryPage categoryId="calculator" />} />
                  <Route path="/pdf-tools" element={<PdfToolsPage />} />

                  {/* SwiftKnot AI Android APK Builder */}
                  <Route path="/apk-builder" element={<ApkBuilderHomePage />} />
                  <Route path="/apk-builder/new" element={<ApkNewProjectPage />} />
                  <Route path="/apk-builder/projects" element={<ApkProjectsPage />} />
                  <Route path="/apk-builder/project/:id" element={<ApkProjectDetailPage />} />
                  <Route path="/apk-builder/build/:id" element={<ApkBuildDetailPage />} />
                  <Route path="/apk-builder/docs" element={<ApkDocsPage />} />

                  {/* 15 Dedicated Tool Pages */}
                  <Route path="/image-compressor" element={<ImageCompressorPage />} />
                  <Route path="/image-resizer" element={<ImageResizerPage />} />
                  <Route path="/image-format-converter" element={<ImageFormatConverterPage />} />
                  <Route path="/word-counter" element={<WordCounterPage />} />
                  <Route path="/case-converter" element={<CaseConverterPage />} />
                  <Route path="/text-reverser" element={<TextReverserPage />} />
                  <Route path="/json-formatter" element={<JsonFormatterPage />} />
                  <Route path="/base64-encoder-decoder" element={<Base64ToolPage />} />
                  <Route path="/age-calculator" element={<AgeCalculatorPage />} />
                  <Route path="/percentage-calculator" element={<PercentageCalculatorPage />} />
                  <Route path="/bmi-calculator" element={<BmiCalculatorPage />} />
                  <Route path="/unit-converter" element={<UnitConverterPage />} />
                  <Route path="/qr-code-generator" element={<QrCodeGeneratorPage />} />
                  <Route path="/password-generator" element={<PasswordGeneratorPage />} />
                  <Route path="/color-picker" element={<ColorPickerPage />} />

                  {/* Informational & Legal Pages */}
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                  <Route path="/terms" element={<TermsPage />} />
                  <Route path="/disclaimer" element={<DisclaimerPage />} />

                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </main>
              <Footer />
            </div>
          </ThemeProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
