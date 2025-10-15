import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { OnchainProviders } from './providers/OnchainProviders';
import Layout from './components/Layout';
import Home from './pages/Home';
import MizanPay from './pages/MizanPay';
import Protocol from './pages/Protocol';

function App() {
  return (
    <OnchainProviders>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/mizanpay" element={<MizanPay />} />
            <Route path="/protocol" element={<Protocol />} />
          </Routes>
        </Layout>
      </Router>
    </OnchainProviders>
  );
}

export default App;
