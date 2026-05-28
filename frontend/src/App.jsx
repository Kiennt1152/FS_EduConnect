import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ClassSearchPage from './pages/ClassSearchPage';
import ClassDetailPage from './pages/ClassDetailPage';
import TutorSearchPage from './pages/TutorSearchPage';
import TutorDetailPage from './pages/TutorDetailPage';
import DashboardPage from './pages/DashboardPage';
import PostClassPage from './pages/PostClassPage';
import NotificationsPage from './pages/NotificationsPage';
import ChatPage from './pages/ChatPage';
import PaymentPage from './pages/PaymentPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import ProfileSetupPage from './pages/ProfileSetupPage';
import ClientProfilePage from './pages/ClientProfilePage';

const PrivateRoute = ({ children, roles }) => {
  const { user, token } = useSelector(s => s.auth);
  if (!token) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user?.role)) return <Navigate to="/" replace />;
  return children;
};

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="classes" element={<ClassSearchPage />} />
        <Route path="classes/:id" element={<ClassDetailPage />} />
        <Route path="tutors" element={<TutorSearchPage />} />
        <Route path="tutors/:id" element={<TutorDetailPage />} />
        <Route path="dashboard" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
        <Route path="profile/setup" element={<PrivateRoute><ProfileSetupPage /></PrivateRoute>} />
        <Route path="profile/basic" element={<PrivateRoute><ClientProfilePage /></PrivateRoute>} />
        <Route path="post-class" element={
          <PrivateRoute roles={['CLIENT','PROVIDER']}><PostClassPage /></PrivateRoute>
        }/>
        <Route path="notifications" element={<PrivateRoute><NotificationsPage /></PrivateRoute>} />
        <Route path="chat" element={<PrivateRoute><ChatPage /></PrivateRoute>} />
        <Route path="payment" element={<PrivateRoute><PaymentPage /></PrivateRoute>} />
        <Route path="admin" element={
          <PrivateRoute roles={['ADMIN']}><AdminDashboardPage /></PrivateRoute>
        }/>
      </Route>
    </Routes>
  );
}
