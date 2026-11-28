// Booking page (/book): the appointment request form with live time-slot
// availability, the WhatsApp follow-up, and a side panel with contact details,
// next steps and opening hours.
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Seo from '../components/Seo.jsx';
import Section from '../components/ui/Section.jsx';
import PhoneIcon from '../components/layout/PhoneIcon.jsx';
import SlotPicker from '../components/ui/SlotPicker.jsx';
import HoursTable from '../components/ui/HoursTable.jsx';
import { TextField, SelectField, TextAreaField, ConsentCheckbox } from '../components/ui/FormField.jsx';
import { bookingFormSchema, SERVICE_GROUPS } from '../lib/formSchemas.js';
import { api, ApiError, inlineErrorMessage } from '../lib/api.js';
import { reportServiceError } from '../lib/serviceErrors.js';
import { IconClock } from '../components/ui/icons.jsx';
import { useSiteSettings } from '../hooks/useSiteSettings.js';
import { buildBookingWhatsAppMessage, buildWhatsAppUrl } from '../lib/whatsapp.js';
import { isServiceKey } from '../lib/services.js';

const PATIENT_OPTIONS = [
  ['new', 'This would be my first visit'],
  ['returning', 'I am a returning patient'],
];

export default function Book() {
  const navigate = useNavigate();
  // Service pages link here as /book?service=lab-test, so the visitor
  // doesn't have to find their service again in the list.
  const [searchParams] = useSearchParams();
  const presetService = searchParams.get('service');
  const settings = useSiteSettings();
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    getValues,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: { service: isServiceKey(presetService) ? presetService : '' },
  });

  // The visitor's local date (en-CA formats as YYYY-MM-DD); the server
  // re-checks against clinic time anyway.
  const today = new Date().toLocaleDateString('en-CA');
  const date = watch('preferredDate');
  const isEmergency = watch('service') === 'emergency';

  // Refreshed every minute while the page is open, so a slot someone else
  // books shows as taken without a reload.
  const { data: availability, isLoading: slotsLoading } = useQuery({
    queryKey: ['availability', date],
    queryFn: () => api.getAvailability(date),
    enabled: Boolean(date),
    refetchInterval: 60000,
    refetchOnWindowFocus: true,
  });
  const slots = availability?.slots;

  // A slot picked for one date means nothing on another.
  useEffect(() => {
    setValue('slotHour', null);
  }, [date, setValue]);

  // Clear the choice if it stops being selectable (booked meanwhile, passed,
  // or the treatment changed from emergency to something else).
  useEffect(() => {
    const picked = slots?.find((s) => String(s.hour) === getValues('slotHour'));
    if (picked && picked.status !== 'available' && !(isEmergency && picked.status === 'taken')) {
      setValue('slotHour', null);
    }
  }, [slots, isEmergency, getValues, setValue]);

  const onSubmit = async (data) => {
    setServerError('');
    setSubmitting(true);
    // Opened synchronously (before the await) so browsers still treat this
    // as a user-gesture-triggered tab rather than a blocked popup; we point
    // it at the pre-filled WhatsApp message once the booking has saved.
    const waWindow = window.open('', '_blank');
    if (waWindow) waWindow.opener = null;
    try {
      await api.submitBooking(data);
      const waMessage = buildBookingWhatsAppMessage(data);
      if (waWindow) waWindow.location.href = buildWhatsAppUrl(settings.waHref, waMessage);
      navigate('/thank-you', { state: { waMessage } });
    } catch (err) {
      if (waWindow) waWindow.close();
      if (err instanceof ApiError && err.fieldErrors) {
        Object.entries(err.fieldErrors).forEach(([field, message]) => setError(field, { message }));
        // Taken by someone else since the list loaded: show the fresh state.
        if (err.status === 409) queryClient.invalidateQueries({ queryKey: ['availability', data.preferredDate] });
      } else {
        reportServiceError(err);
        setServerError(inlineErrorMessage(err, 'Something went wrong. Please call us instead.'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Seo
        title="Book an Appointment in Livingstone | Livora"
        description="Book a medical or dental appointment at Livora in Livingstone: consultations, tests, nursing care, maternal and child health and dentistry."
        path="/book"
      />

      {/* Page hero */}
      <section className="relative bg-ink text-white overflow-hidden isolate">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-[.38]"
          style={{ backgroundImage: "url('/img/patient-smiling-portrait.jpg')" }}
        />
        <div
          className="absolute inset-0 z-[1]"
          style={{ background: 'linear-gradient(90deg, rgba(10,42,51,.92) 12%, rgba(10,42,51,.62) 100%)' }}
        />
        <div className="container relative z-[2]">
          <div className="max-w-[760px] pt-[92px] pb-[96px] max-[1024px]:pt-[68px] max-[1024px]:pb-[72px]">
            <ul className="flex flex-wrap items-center gap-2 text-[0.82rem] text-haze-700 mb-s2 list-none p-0">
              <li>
                <Link to="/" className="text-haze-400 hover:text-cyan">
                  Home
                </Link>
              </li>
              <li className="before:content-['/'] before:mr-2 before:text-muted">Book an Appointment</li>
            </ul>
            <h1 className="text-white mb-s3">Book your appointment</h1>
            <p className="text-haze-400 text-[1.2rem]">
              Fill this in and we will call you back to confirm, usually within the hour{settings.open247 ? '' : ' during opening hours'}, and
              straight away if it is urgent. If you would rather just talk to someone, call{' '}
              <a href={settings.telHref} className="text-white underline">
                {settings.phoneDisplay}
              </a>
              .
            </p>
          </div>
        </div>
      </section>

      <Section>
        <div className="flex flex-wrap gap-s5">
          {/* Form */}
          <div className="flex-[1.5] min-w-[320px]">
            <div className="bg-white border border-line rounded-[28px] shadow p-s5 max-[767px]:p-s3">
              <h2 className="text-[1.7rem]">Appointment request</h2>
              <p className="lead text-muted text-[1rem] mb-s4">
                Fields marked <span className="text-coral-600">*</span> are required. This is a request, not a
                confirmed slot — we will call you back to confirm the time.
              </p>

              <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid grid-cols-2 gap-x-s3 gap-y-s3 max-[640px]:grid-cols-1">
                <TextField label="Full name" name="fullName" register={register} error={errors.fullName} required placeholder="e.g. Chanda Mwila" />
                <TextField label="Phone number" name="phone" register={register} error={errors.phone} required type="tel" placeholder="e.g. 097 000 0000" />

                <TextField label="Email address" name="email" register={register} error={errors.email} type="email" placeholder="you@example.com" />
                <SelectField label="Have you been to Livora before?" name="patientType" register={register} error={errors.patientType} options={PATIENT_OPTIONS} />

                <SelectField label="What do you need?" name="service" register={register} error={errors.service} groups={SERVICE_GROUPS} required full />

                <TextField label="Preferred date" name="preferredDate" register={register} error={errors.preferredDate} required type="date" min={today} />

                <SlotPicker
                  name="slotHour"
                  register={register}
                  error={errors.slotHour}
                  date={date}
                  slots={slots}
                  closed={availability?.closed}
                  loading={slotsLoading}
                  allowTaken={isEmergency}
                />

                <TextAreaField
                  label="Anything we should know?"
                  name="message"
                  register={register}
                  error={errors.message}
                  placeholder="Tell us about your symptoms, any medication you take, or anything that makes appointments difficult for you. Nervous patients: say so here and we will give you more time."
                />

                <ConsentCheckbox name="consentGiven" register={register} error={errors.consentGiven}>
                  I agree that Livora may contact me by phone, SMS or WhatsApp about this appointment
                  request, per the <Link to="/privacy" className="underline">privacy policy</Link>.{' '}
                  <span className="text-coral-600">*</span>
                </ConsentCheckbox>

                {serverError && (
                  <div className="col-span-2 max-[640px]:col-span-1 bg-coral-wash border border-coral-600/30 text-coral-600 text-[0.9rem] font-semibold rounded-xl px-4 py-3">
                    {serverError}
                  </div>
                )}

                <div className="col-span-2 max-[640px]:col-span-1">
                  <button type="submit" disabled={submitting} className="btn btn--primary btn--lg btn--block disabled:opacity-60">
                    {submitting ? 'Sending…' : 'Request Appointment'}
                  </button>
                  <p className="text-[0.85rem] text-muted mt-s2">
                    Need to be seen today? Do not wait for a callback: call{' '}
                    <a href={settings.telHref} className="underline">
                      {settings.phoneDisplay}
                    </a>
                    . For anything life-threatening, go straight to the nearest hospital.
                  </p>
                </div>
              </form>
            </div>
          </div>

          {/* Side panel */}
          <div className="flex-1 min-w-[280px]">
            <div className="bg-ink-800 rounded-[18px] p-s4">
              <span className="inline-flex items-center justify-center w-[58px] h-[58px] rounded-2xl bg-white/10 text-cyan mb-s3">
                <PhoneIcon className="w-[27px] h-[27px]" />
              </span>
              <h3 className="text-white">Would rather just call?</h3>
              <p className="text-haze-600">A real person answers {settings.whenOpen}. No menus, no call-back queue.</p>
              <div className="flex flex-col gap-s2 mt-s3">
                <a href={settings.telHref} className="btn btn--primary btn--block">
                  {settings.phoneDisplay}
                </a>
                <a href={settings.waHref} target="_blank" rel="noopener noreferrer" className="btn btn--ghost-light btn--block">
                  Message on WhatsApp
                </a>
              </div>
            </div>

            <div className="bg-white border border-line rounded-[18px] p-s4 mt-s4">
              <h3>What happens next</h3>
              <div className="flex flex-col gap-s3 mt-s3">
                {[
                  ['We call you back', `Usually within the hour${settings.open247 ? '' : ' during opening hours'}, and straight away if you have said it is urgent.`],
                  ['We confirm your slot', 'We agree a time that actually works for you and send a confirmation by SMS or WhatsApp.'],
                  ['You come in', 'Bring your NRC. Arrive ten minutes early for a first visit.'],
                ].map(([t, b], i) => (
                  <div key={t} className="flex gap-3">
                    <span className="flex-none w-[42px] h-[42px] rounded-none bg-cyan text-white flex items-center justify-center font-extrabold">
                      {i + 1}
                    </span>
                    <div>
                      <h4 className="mb-1">{t}</h4>
                      <p className="text-[0.94rem] text-muted">{b}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-sand rounded-[18px] p-s4 mt-s4">
              <h3 className="flex items-center gap-2">
                <IconClock className="w-[22px] h-[22px] text-cyan" />
                Opening hours
              </h3>
              <p className="mb-s3">Online bookings are offered in these hours, in one-hour slots.</p>
              <HoursTable />
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
