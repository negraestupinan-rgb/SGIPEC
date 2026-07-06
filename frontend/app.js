import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './components/Login';
import RegistroProveedor from './components/RegistroProveedor';

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<Login />} />
                <Route path="/registro-proveedor" element={<RegistroProveedor />} />
            </Routes>
        </Router>
    );
}

export default App;
