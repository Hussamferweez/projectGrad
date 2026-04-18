-- Clinico database schema
create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('doctor', 'patient')),
  full_name text not null,
  phone text,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.patients (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid references auth.users(id) on delete set null,
  user_id uuid unique references auth.users(id) on delete set null,
  first_name text not null,
  last_name text not null,
  email text not null,
  date_of_birth date not null,
  gender text not null check (gender in ('male', 'female', 'other')),
  phone text not null default '',
  notes text,
  allergies text[] default '{}',
  emergency_contact_name text,
  emergency_contact_phone text,
  medical_alerts text,
  last_visit date,
  visits_count integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid not null references auth.users(id) on delete cascade,
  patient_id uuid not null references public.patients(id) on delete cascade,
  service text not null,
  treatment_type text not null,
  scheduled_at timestamptz not null,
  status text not null check (status in ('scheduled', 'in_progress', 'completed', 'cancelled')) default 'scheduled',
  payment_method text not null check (payment_method in ('cash', 'card', 'insurance')) default 'cash',
  payment_status text not null check (payment_status in ('pending', 'paid', 'failed')) default 'pending',
  amount numeric(10,2) not null default 0,
  booked_by text not null,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid references public.appointments(id) on delete set null,
  doctor_id uuid not null references auth.users(id) on delete cascade,
  patient_id uuid not null references public.patients(id) on delete cascade,
  amount numeric(10,2) not null,
  method text not null check (method in ('cash', 'card', 'insurance')),
  status text not null check (status in ('pending', 'paid', 'failed')) default 'pending',
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_patients_doctor_id on public.patients(doctor_id);
create index if not exists idx_patients_user_id on public.patients(user_id);
create index if not exists idx_appointments_doctor_id on public.appointments(doctor_id);
create index if not exists idx_appointments_patient_id on public.appointments(patient_id);
create index if not exists idx_payments_doctor_id on public.payments(doctor_id);
create index if not exists idx_payments_patient_id on public.payments(patient_id);

alter table public.profiles enable row level security;
alter table public.patients enable row level security;
alter table public.appointments enable row level security;
alter table public.payments enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
for select using (id = auth.uid());

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
for insert with check (id = auth.uid());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
for update using (id = auth.uid());

drop policy if exists "patients_select_doctor_or_self" on public.patients;
create policy "patients_select_doctor_or_self" on public.patients
for select using (doctor_id = auth.uid() or user_id = auth.uid());

drop policy if exists "patients_insert_doctor_or_self" on public.patients;
create policy "patients_insert_doctor_or_self" on public.patients
for insert with check (doctor_id = auth.uid() or user_id = auth.uid());

drop policy if exists "patients_update_doctor_or_self" on public.patients;
create policy "patients_update_doctor_or_self" on public.patients
for update using (doctor_id = auth.uid() or user_id = auth.uid());

drop policy if exists "patients_delete_doctor_only" on public.patients;
create policy "patients_delete_doctor_only" on public.patients
for delete using (doctor_id = auth.uid());

drop policy if exists "appointments_select_doctor_or_patient" on public.appointments;
create policy "appointments_select_doctor_or_patient" on public.appointments
for select using (
  doctor_id = auth.uid()
  or exists (
    select 1 from public.patients p where p.id = patient_id and p.user_id = auth.uid()
  )
);

drop policy if exists "appointments_insert_doctor_only" on public.appointments;
create policy "appointments_insert_doctor_only" on public.appointments
for insert with check (doctor_id = auth.uid());

drop policy if exists "appointments_update_doctor_only" on public.appointments;
create policy "appointments_update_doctor_only" on public.appointments
for update using (doctor_id = auth.uid());

drop policy if exists "appointments_delete_doctor_only" on public.appointments;
create policy "appointments_delete_doctor_only" on public.appointments
for delete using (doctor_id = auth.uid());

drop policy if exists "payments_select_doctor_or_patient" on public.payments;
create policy "payments_select_doctor_or_patient" on public.payments
for select using (
  doctor_id = auth.uid()
  or exists (
    select 1 from public.patients p where p.id = patient_id and p.user_id = auth.uid()
  )
);

drop policy if exists "payments_insert_doctor_only" on public.payments;
create policy "payments_insert_doctor_only" on public.payments
for insert with check (doctor_id = auth.uid());

drop policy if exists "payments_update_doctor_only" on public.payments;
create policy "payments_update_doctor_only" on public.payments
for update using (doctor_id = auth.uid());
