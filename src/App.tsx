import { useEffect } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { CompareTray } from '@/src/components/CompareTray';
import { InquiryModalProvider } from '@/src/components/InquiryModal';
import { Layout } from '@/src/components/Layout';
import { CompareProvider } from '@/src/hooks/useCompareList';
import { InquiryProvider } from '@/src/hooks/useInquiryList';
import { AboutPage } from '@/src/pages/AboutPage';
import { ComparePage } from '@/src/pages/ComparePage';
import { ContactPage } from '@/src/pages/ContactPage';
import { HomePage } from '@/src/pages/HomePage';
import { InquiryPage } from '@/src/pages/InquiryPage';
import { InstallmentPage } from '@/src/pages/InstallmentPage';
import { LaptopDetailPage } from '@/src/pages/LaptopDetailPage';
import { LaptopsPage } from '@/src/pages/LaptopsPage';
import { NotFoundPage } from '@/src/pages/NotFoundPage';
import { PCBuilderPage } from '@/src/pages/PCBuilderPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <ScrollToTop />
        <CompareProvider>
          <InquiryProvider>
            <InquiryModalProvider>
              <Layout>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/laptops" element={<LaptopsPage />} />
                  <Route path="/laptops/:slug" element={<LaptopDetailPage />} />
                  <Route path="/compare" element={<ComparePage />} />
                  <Route path="/build" element={<PCBuilderPage />} />
                  <Route path="/inquiry" element={<InquiryPage />} />
                  <Route path="/installment" element={<InstallmentPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Layout>
              <CompareTray />
            </InquiryModalProvider>
          </InquiryProvider>
        </CompareProvider>
      </BrowserRouter>
    </HelmetProvider>
  );
}
