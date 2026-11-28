// Dashboard: Site settings. Contact details, social links and the weekly
// opening hours that the whole public site and the booking slots use.
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Seo from '../../components/Seo.jsx';
import { TextField } from '../../components/ui/FormField.jsx';
import OpeningHoursEditor from '../../components/admin/OpeningHoursEditor.jsx';
import { siteSettingsSchema } from '../../lib/formSchemas.js';
import { normaliseHours } from '../../lib/hours.js';
import { api, inlineErrorMessage } from '../../admin/api.js';
import { FormSkeleton } from '../../components/ui/Skeleton.jsx';
import { reportServiceError } from '../../lib/serviceErrors.js';

export default function AdminSettings() {
  const queryClient = useQueryClient();
  const [saveState, setSaveState] = useState(''); // '', 'saving', 'saved', 'error'
  const [saveError, setSaveError] = useState('');
  const [openingHours, setOpeningHours] = useState(null);

  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: async () => (await api.getSettings()).settings,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(siteSettingsSchema) });

  // Populate the form once settings load (react-hook-form's defaultValues
  // can't be async, so reset() once the query resolves). Opening hours are
  // edited outside react-hook-form, in their own state.
  useEffect(() => {
    if (!settings) return;
    reset({ ...settings, facebookUrl: settings.facebookUrl || '', instagramUrl: settings.instagramUrl || '', tiktokUrl: settings.tiktokUrl || '' });
    setOpeningHours(normaliseHours(settings.openingHours));
  }, [settings, reset]);

  const hoursInvalid = openingHours?.some((d) => d && d.open >= d.close);

  const onSubmit = async (data) => {
    if (hoursInvalid) {
      setSaveState('error');
      setSaveError('Check the opening hours: each closing time must be after its opening time.');
      return;
    }
    setSaveState('saving');
    setSaveError('');
    try {
      await api.updateSettings({ ...data, openingHours });
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      setSaveState('saved');
      setTimeout(() => setSaveState(''), 2000);
    } catch (err) {
      reportServiceError(err);
      const message = inlineErrorMessage(err, 'Something went wrong.');
      setSaveState(message ? 'error' : '');
      setSaveError(message);
    }
  };

  if (!settings || !openingHours) return <FormSkeleton />;

  return (
    <div>
      <Seo title="Site Settings | Livora Admin" description="Manage contact details and opening hours." path="/settings" noindex />
      <h1 className="text-[1.6rem] mb-s3">Site settings</h1>
      <p className="text-muted mb-s4 max-w-[560px]">
        These details appear across the whole public site — header, footer, contact page and every call-to-action.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="bg-white border border-line rounded-[18px] p-s4 max-w-[720px] grid grid-cols-2 gap-x-s3 gap-y-s3">
        <TextField label="Phone (display)" name="phoneDisplay" register={register} error={errors.phoneDisplay} required placeholder="+260 77 803 7074" />
        <TextField label="Phone (tel: / WhatsApp)" name="phoneDial" register={register} error={errors.phoneDial} required placeholder="+260778037074" />
        <TextField label="Email" name="email" register={register} error={errors.email} required type="email" full />
        <TextField label="Address line 1" name="addressLine1" register={register} error={errors.addressLine1} required />
        <TextField label="Address line 2" name="addressLine2" register={register} error={errors.addressLine2} required />
        <TextField label="Facebook URL" name="facebookUrl" register={register} error={errors.facebookUrl} placeholder="https://facebook.com/…" />
        <TextField label="Instagram URL" name="instagramUrl" register={register} error={errors.instagramUrl} placeholder="https://instagram.com/…" />
        <TextField label="TikTok URL" name="tiktokUrl" register={register} error={errors.tiktokUrl} placeholder="https://tiktok.com/@…" full />

        <fieldset className="col-span-2 border-t border-line pt-s3 mt-s1">
          <legend className="text-[1.05rem] font-bold text-ink pr-2">Opening hours</legend>
          <p className="text-[0.85rem] text-muted mb-s2">
            Shown across the site, and online bookings are only offered in these hours (one-hour slots). Tick
            &ldquo;24 hours&rdquo; for a day the clinic never closes. When every day is 24 hours the site says
            &ldquo;Open 24 hours, 7 days a week&rdquo;; otherwise it also tells visitors the clinic is closed on public
            holidays.
          </p>
          <OpeningHoursEditor value={openingHours} onChange={setOpeningHours} />
        </fieldset>

        {saveState === 'error' && (
          <div className="col-span-2 bg-coral-wash border border-coral-600/30 text-coral-600 text-[0.9rem] font-semibold rounded-xl px-4 py-3">
            {saveError}
          </div>
        )}

        <div className="col-span-2 flex items-center gap-s2">
          <button type="submit" disabled={saveState === 'saving'} className="btn btn--primary disabled:opacity-60">
            {saveState === 'saving' ? 'Saving…' : 'Save changes'}
          </button>
          {saveState === 'saved' && <span className="text-[0.85rem] font-semibold text-success">Saved</span>}
        </div>
      </form>
    </div>
  );
}
