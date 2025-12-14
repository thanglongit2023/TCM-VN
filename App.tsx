import React, { useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Patients } from './pages/Patients';
import { Visits } from './pages/Visits';
import { Catalog } from './pages/Catalog';
import { Protocols } from './pages/Protocols';
import { ImportData } from './pages/ImportData';
import { db } from './services/db';

const App: React.FC = () => {
  useEffect(() => {
    // Initialize DB with seed data on first load
    db.init();
  }, []);

  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="patients" element={<Patients />} />
          <Route path="visits" element={<Visits />} />
          <Route path="diseases" element={<Catalog type="disease" />} />
          <Route path="methods" element={<Catalog type="method" />} />
          <Route path="protocols" element={<Protocols />} />
          <Route path="import" element={<ImportData />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
};

export default App;
