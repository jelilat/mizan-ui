import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import MizanPay from './pages/MizanPay';
import Protocol from './pages/Protocol';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/mizanpay" element={<MizanPay />} />
          <Route path="/protocol" element={<Protocol />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
