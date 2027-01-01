import { lazy, Suspense } from 'react'
import { Navigate, Routes, Route } from 'react-router-dom'
import HomePage from './page/HomePage'
import AuthLayout from './layout/AuthLayout'
import LoginPage from './page/auth/LoginPage'
import RegisterPage from './page/auth/RegisterPage'
import CompletePage from './page/auth/CompletePage'
import ProtectLayout from './layout/ProtectLayout'
import TelefonoLayout from './layout/TelefonoLayout'
import { useCurrentUser, useSessionExpired } from './hooks/auth'
import TorneoListPage from './page/TorneoListPage'
import TorneoPage from './page/TorneoPage'
import CreateTeamPage from './page/team/CreateTeamPage'
import SinEquipoPage from './page/team/SinEquipoPage'
import ContactPage from './page/ContactPage'
import AboutPage from './page/public/about/AboutPage'
import ScrollToTop from './components/ScrollToTop'
import NotFoundPage from './page/public/not-found/NotFoundPage'
import PublicLayout from './layout/PublicLayout'
import TeamPublicPage from './page/public/team/TeamPublicPage'
import OrganizerPublicPage from './page/public/organizer/OrganizerPublicPage'
import { useRouteTitle } from './lib/pageTitle'
import InvitePage from './page/invite/InvitePage'
import JoinTeamPage from './page/invite/JoinTeamPage'

// El panel y la transmisión se descargan solo al entrar: quien visita la web no los necesita.
const AdminLayout = lazy(() => import('./layout/AdminLayout'))
const DashboardPage = lazy(() => import('./page/admin/dashboard/DashboardPage'))
const AdminUsersPage = lazy(() => import('./page/admin/users/AdminUsersPage'))
const MyTeamsPage = lazy(() => import('./page/admin/teams/MyTeamsPage'))
const PlayingPage = lazy(() => import('./page/admin/playing/PlayingPage'))
const MyResultsPage = lazy(() => import('./page/admin/results/MyResultsPage'))
const TournamentResultsPage = lazy(() => import('./page/admin/results/TournamentResultsPage'))
const OrganizerPage = lazy(() => import('./page/admin/organizer/OrganizerPage'))
const ProfilePage = lazy(() => import('./page/admin/profile/ProfilePage'))
const CreateTorneoPage = lazy(() => import('./page/admin/CreateTorneoPage'))
const TorneoAdminPage = lazy(() => import('./page/admin/TorneoAdminPage'))
const AdminTeamPage = lazy(() => import('./page/admin/team/AdminTeamPage'))
const AdminAgentsPage = lazy(() => import('./page/admin/agents/AdminAgentsPage'))
const AdminBattlePage = lazy(() => import('./page/admin/battle/AdminBattlePage'))
const AdminBracketPage = lazy(() => import('./page/admin/bracket/AdminBracketPage'))
const DesignsPage = lazy(() => import('./page/admin/designs/DesignsPage'))
const AdminObsPage = lazy(() => import('./page/admin/obs/AdminObsPage'))
const ObsOverlayPage = lazy(() => import('./page/obs/ObsOverlayPage'))

function App() {

  // Valida el token al iniciar y deja al usuario en la cache de TanStack Query.
  useCurrentUser()
  useSessionExpired()
  useRouteTitle()

  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="sobre-nosotros" element={<AboutPage />} />
          <Route path="contacto" element={<ContactPage />} />
          <Route path="torneos" element={<TorneoListPage />} />
          <Route path='torneo/:id' element={<TorneoPage />} />
          <Route element={<TelefonoLayout />}>
            <Route path="invitacion/:token" element={<InvitePage />} />
            <Route path="equipo/unirse/:code" element={<JoinTeamPage />} />
          </Route>
          <Route path="equipo/:id" element={<TeamPublicPage />} />
          <Route path="organizador/:id" element={<OrganizerPublicPage />} />
        </Route>
        <Route path="obs/:id/:screen?" element={<Suspense fallback={null}><ObsOverlayPage /></Suspense>} />
        <Route element={<AuthLayout />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="completar-registro" element={<CompletePage />} />
        </Route>
        <Route element={<TelefonoLayout />}>
          <Route path='torneo/team/create/:id' element={<CreateTeamPage />} />
          <Route path='torneo/:id/sin-equipo' element={<SinEquipoPage />} />
        </Route>
        <Route element={<ProtectLayout />}>
          <Route path="perfil" element={<Navigate to="/admin/perfil" replace />} />
          <Route path="admin" element={<Suspense fallback={<div className="min-h-svh bg-admin-bg" />}><AdminLayout /></Suspense>}>
            <Route index element={<DashboardPage />} />
            <Route path="usuarios" element={<AdminUsersPage />} />
            <Route path="equipos" element={<MyTeamsPage />} />
            <Route path="participaciones" element={<PlayingPage />} />
            <Route path="resultados" element={<MyResultsPage />} />
            <Route path="organizador" element={<OrganizerPage />} />
            <Route path="perfil" element={<ProfilePage />} />
            <Route path="torneo/create" element={<CreateTorneoPage />} />
            <Route path="torneo/:id" element={<TorneoAdminPage />} />
            <Route path='torneo/equipos/:id' element={<AdminTeamPage />} />
            <Route path='torneo/jugadores/:id' element={<AdminAgentsPage />} />
            <Route path='torneo/versus/:id' element={<AdminBattlePage />} />
            <Route path="torneo/bracket/:id" element={<AdminBracketPage />} />
            <Route path="torneo/resultados/:id" element={<TournamentResultsPage />} />
            <Route path="disenos" element={<DesignsPage />} />
            <Route path="torneo/obs/:id" element={<AdminObsPage />} />
          </Route>
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  )
}

export default App
