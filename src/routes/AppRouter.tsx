
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { PublicLayout } from '../layouts/PublicLayout'
import { AppLayout } from '../layouts/AppLayout'
import { AdminLayout } from '../layouts/AdminLayout'
import { LandingPage } from '../pages/LandingPage'
import { LoginPage } from '../pages/LoginPage'
import { SignupPage } from '../pages/SignupPage'
import { AppHome } from '../pages/AppHome'
import { CreateCenterPage } from '../pages/onboarding/CreateCenterPage'
import { PendingPage } from '../pages/PendingPage'
import { ApprovalsListPage } from '../pages/admin/ApprovalsListPage'
import { ApprovalDetailPage } from '../pages/admin/ApprovalDetailPage'
import { AppGate } from './AppGate'

// Phase 2: Onboarding & Setup
import { OnboardingPage } from '../pages/app/OnboardingPage'
import { SettingsPage } from '../pages/app/SettingsPage'
import FleetPage from '../pages/app/setup/FleetPage'
import { DiveSitesPage } from '../pages/app/setup/DiveSitesPage'
import { TripTemplatesPage } from '../pages/app/setup/TripTemplatesPage'
import { ProductsPage } from '../pages/app/setup/ProductsPage'
import DiveSiteCreatePage from '../pages/app/setup/DiveSiteCreatePage'
import DiveSiteEditPage from '../pages/app/setup/DiveSiteEditPage'
import ProductFormPage from '../pages/app/setup/ProductFormPage'

import VehicleCreatePage from '../pages/app/setup/VehicleCreatePage'
import VehicleEditPage from '../pages/app/setup/VehicleEditPage'

// Phase 3: Customer CRM
import { CustomersListPage } from '../pages/app/customers/CustomersListPage'
import { CustomerCreatePage } from '../pages/app/customers/CustomerCreatePage'
import { CustomerProfilePage } from '../pages/app/customers/CustomerProfilePage'
import { CustomerEditPage } from '../pages/app/customers/CustomerEditPage'

// Phase 4: Registration System
import { RegistrationsListPage } from '../pages/app/registrations/RegistrationsListPage'
import RegistrationDetailPage from '../pages/app/registrations/RegistrationDetailPage'
import { RegistrationLinksPage } from '../pages/app/registrations/RegistrationLinksPage'
import { WalkInRegistrationPage } from '../pages/app/registrations/WalkInRegistrationPage'
import { PublicRegistrationPage } from '../pages/public/PublicRegistrationPage'

// Phase 5: Booking Engine
import BookingsListPage from '../pages/app/bookings/BookingsListPage'
import BookingCreatePage from '../pages/app/bookings/BookingCreatePage'
import BookingDetailPage from '../pages/app/bookings/BookingDetailPage'
import BookingsCalendarPage from '../pages/app/bookings/BookingsCalendarPage'
import SessionsListPage from '../pages/app/sessions/SessionsListPage'
import SessionCreatePage from '../pages/app/sessions/SessionCreatePage'

// Phase 6: Planner & Trips
import PlannerPage from '../pages/app/planner/PlannerPage'
import TripsListPage from '../pages/app/trips/TripsListPage'
import TripCreatePage from '../pages/app/trips/TripCreatePage'
import TripDetailPage from '../pages/app/trips/TripDetailPage'
import TripEditPage from '../pages/app/trips/TripEditPage'
import TripManifestPage from '../pages/app/trips/TripManifestPage'
import TripCheckinPage from '../pages/app/trips/TripCheckinPage'

// Phase 8: Inventory
import InventoryLayout from '../pages/app/inventory/InventoryLayout'
import RentalListPage from '../pages/app/inventory/RentalListPage'
import RentalCreatePage from '../pages/app/inventory/RentalCreatePage'
import RentalDetailPage from '../pages/app/inventory/RentalDetailPage'
import ServiceDashboardPage from '../pages/app/inventory/ServiceDashboardPage'
import RetailListPage from '../pages/app/inventory/RetailListPage'
import TripGearAssignmentPage from '../pages/app/trips/TripGearAssignmentPage'

// Phase 9: Machines & Maintenance
import MaintenanceDashboardPage from '../pages/app/machines/MaintenanceDashboardPage'
import CompressorListPage from '../pages/app/machines/CompressorListPage'
import CompressorFormPage from '../pages/app/machines/CompressorFormPage'
import CompressorDetailPage from '../pages/app/machines/CompressorDetailPage'
import CylinderListPage from '../pages/app/machines/CylinderListPage'
import FillLogPage from '../pages/app/machines/FillLogPage'
import BoatListPage from '../pages/app/machines/BoatListPage'
import BoatDetailPage from '../pages/app/machines/BoatDetailPage'
// Phase 10: Finance & Reporting
import POSPage from '../pages/app/finance/POSPage'
import InvoiceListPage from '../pages/app/finance/InvoiceListPage'
import ExpensePage from '../pages/app/finance/ExpensePage'
import CashShiftPage from '../pages/app/finance/CashShiftPage'
import ReportingPage from '../pages/app/finance/ReportingPage'

export function AppRouter() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Public Routes */}
                <Route element={<PublicLayout />}>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/signup" element={<SignupPage />} />

                    {/* Phase 4: Public Registration */}
                    <Route path="/r/:centerSlug/:token" element={<PublicRegistrationPage />} />
                </Route>

                {/* Protected Gate */}
                <Route element={<AppGate />}>

                    {/* Onboarding Flow */}
                    <Route path="/onboarding/create-center" element={<CreateCenterPage />} />

                    {/* Status Pages */}
                    <Route path="/pending" element={<PendingPage />} />

                    {/* Member App */}
                    <Route path="/app" element={<AppLayout />}>
                        <Route index element={<AppHome />} />
                        <Route path="onboarding" element={<OnboardingPage />} />
                        <Route path="settings" element={<SettingsPage />} />
                        <Route path="setup/fleet" element={<FleetPage />} />
                        <Route path="setup/fleet/new" element={<VehicleCreatePage />} />
                        <Route path="setup/fleet/:id/edit" element={<VehicleEditPage />} />
                        <Route path="setup/dive-sites" element={<DiveSitesPage />} />
                        <Route path="setup/dive-sites/new" element={<DiveSiteCreatePage />} />
                        <Route path="setup/dive-sites/:id/edit" element={<DiveSiteEditPage />} />
                        <Route path="setup/trip-templates" element={<TripTemplatesPage />} />
                        <Route path="setup/products" element={<ProductsPage />} />
                        <Route path="setup/products/new" element={<ProductFormPage />} />
                        <Route path="setup/products/:id/edit" element={<ProductFormPage />} />

                        {/* CRM */}
                        <Route path="customers" element={<CustomersListPage />} />
                        <Route path="customers/new" element={<CustomerCreatePage />} />
                        <Route path="customers/:id" element={<CustomerProfilePage />} />
                        <Route path="customers/:id/edit" element={<CustomerEditPage />} />

                        {/* Phase 4: Registrations */}
                        <Route path="registrations" element={<RegistrationsListPage />} />
                        <Route path="registrations/:id" element={<RegistrationDetailPage />} />
                        <Route path="registrations/links" element={<RegistrationLinksPage />} />
                        <Route path="registrations/walk-in" element={<WalkInRegistrationPage />} />

                        {/* Phase 5: Bookings */}
                        <Route path="bookings" element={<BookingsListPage />} />
                        <Route path="bookings/new" element={<BookingCreatePage />} />
                        <Route path="bookings/:id" element={<BookingDetailPage />} />
                        <Route path="calendar" element={<BookingsCalendarPage />} />
                        <Route path="sessions" element={<SessionsListPage />} />
                        <Route path="sessions/new" element={<SessionCreatePage />} />

                        {/* Phase 6: Planner & Trips */}
                        <Route path="planner" element={<PlannerPage />} />
                        <Route path="trips" element={<TripsListPage />} />
                        <Route path="trips/new" element={<TripCreatePage />} />
                        <Route path="trips/:id" element={<TripDetailPage />} />
                        <Route path="trips/:id/edit" element={<TripEditPage />} />
                        <Route path="trips/:id/gear" element={<TripGearAssignmentPage />} />
                        <Route path="trips/:id/checkin" element={<TripCheckinPage />} />

                        {/* Phase 8: Inventory */}
                        <Route path="inventory" element={<InventoryLayout />}>
                            <Route index element={<Navigate to="rentals" replace />} />
                            <Route path="rentals" element={<RentalListPage />} />
                            <Route path="rentals/new" element={<RentalCreatePage />} />
                            <Route path="rentals/:id" element={<RentalDetailPage />} />
                            <Route path="service" element={<ServiceDashboardPage />} />
                            <Route path="retail" element={<RetailListPage />} />
                        </Route>

                        {/* Phase 9: Machines & Maintenance */}
                        <Route path="maintenance" element={<MaintenanceDashboardPage />} />
                        <Route path="machines/compressors" element={<CompressorListPage />} />
                        <Route path="machines/compressors/new" element={<CompressorFormPage />} />
                        <Route path="machines/compressors/:id" element={<CompressorDetailPage />} />
                        <Route path="machines/compressors/:id/edit" element={<CompressorFormPage />} />
                        <Route path="machines/cylinders" element={<CylinderListPage />} />
                        <Route path="machines/fills" element={<FillLogPage />} />
                        <Route path="machines/boats" element={<BoatListPage />} />
                        <Route path="machines/boats/:id" element={<BoatDetailPage />} />

                        {/* Phase 10: Finance */}
                        <Route path="finance/pos" element={<POSPage />} />
                        <Route path="finance/invoices" element={<InvoiceListPage />} />
                        <Route path="finance/expenses" element={<ExpensePage />} />
                        <Route path="finance/cash-shifts" element={<CashShiftPage />} />
                        <Route path="finance/reporting" element={<ReportingPage />} />
                    </Route>

                    {/* Standalone Pages (Print/Full Screen) */}
                    <Route path="/app/trips/:id/manifest" element={<TripManifestPage />} />


                    {/* Platform Admin */}
                    <Route path="/admin" element={<AdminLayout />}>
                        <Route index element={<Navigate to="/admin/approvals" replace />} />
                        <Route path="approvals" element={<ApprovalsListPage />} />
                        <Route path="approvals/:id" element={<ApprovalDetailPage />} />
                    </Route>

                </Route>

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    )
}
