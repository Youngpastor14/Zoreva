import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ArrowRight } from 'lucide-react';
import { NIGERIAN_CITIES, type FlavourConfig } from '../data/brand';
import { MagneticButton } from './MagneticButton';

interface FormValues {
  name: string;
  email: string;
  city: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  city?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  if (values.name.trim().length < 2) {
    errors.name = 'Tell us the name to put on the cooler list.';
  }
  if (!EMAIL_RE.test(values.email.trim())) {
    errors.email = 'Enter a valid email address so we can write to you.';
  }
  if (!values.city.trim()) {
    errors.city = 'Pick or type your city so we know where to bring the fizz.';
  }
  return errors;
}

const CELEBRATION_BUBBLES = [
  { x: -120, y: -110, size: 14, delay: 0 },
  { x: -64, y: -150, size: 9, delay: 0.08 },
  { x: 18, y: -162, size: 12, delay: 0.12 },
  { x: 88, y: -136, size: 16, delay: 0.04 },
  { x: 132, y: -96, size: 10, delay: 0.16 },
  { x: -96, y: -62, size: 8, delay: 0.2 },
  { x: 64, y: -74, size: 11, delay: 0.1 },
];

export function LaunchFormSection({ activeFlavour }: { activeFlavour: FlavourConfig }) {
  const [values, setValues] = useState<FormValues>({
    name: '',
    email: '',
    city: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<keyof FormValues, boolean>>({
    name: false,
    email: false,
    city: false,
  });
  const [submittedData, setSubmittedData] = useState<FormValues | null>(null);

  const handleChange = (field: keyof FormValues, value: string) => {
    const next = { ...values, [field]: value };
    setValues(next);
    if (touched[field]) {
      setErrors(validate(next));
    }
  };

  const handleBlur = (field: keyof FormValues) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors(validate(values));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validate(values);
    setTouched({ name: true, email: true, city: true });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    // Front-end only: intentionally does not send or store any data anywhere.
    setSubmittedData({
      name: values.name.trim(),
      email: values.email.trim(),
      city: values.city.trim(),
    });
  };

  const handleReset = () => {
    setSubmittedData(null);
    setValues({ name: '', email: '', city: '' });
    setTouched({ name: false, email: false, city: false });
    setErrors({});
  };

  return (
    <section
      id="join"
      aria-label="Join the ZOREVA launch list"
      className="theme-bg-deep text-[#FFF4E6] py-24 sm:py-32 lg:py-36 overflow-x-clip"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left invitation copy */}
          <div className="lg:col-span-5">
            <p className="text-xs sm:text-sm font-medium text-[#F2A93B] mb-3">
              First drop · Nigeria
            </p>
            <h2
              className="font-display font-bold leading-[1.0] tracking-[-0.03em] text-balance"
              style={{ fontSize: 'clamp(2.5rem, 5.5vw, 5rem)' }}
            >
              Get first crack.
            </h2>
            <p className="mt-6 text-base sm:text-lg leading-relaxed text-[#FFF4E6]/84 max-w-[40ch]">
              No spam, no noisy newsletters. Just one clean heads-up when the first cold
              cans land in your city — starting with {activeFlavour.name}.
            </p>
            <p className="mt-6 text-xs leading-relaxed text-[#FFF4E6]/62 max-w-[40ch]">
              Preview note: this launch form runs entirely in your browser and does not
              send or store any information.
            </p>
          </div>

          {/* Right interactive form / animated success state */}
          <div className="lg:col-span-7">
            <div className="bg-[#FFF4E6] text-[#1A0A0F] rounded-2xl p-7 sm:p-10 lg:p-12 relative overflow-hidden">
              <AnimatePresence mode="wait">
                {submittedData ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="py-10 sm:py-12 text-center relative"
                    role="status"
                    aria-live="polite"
                  >
                    {/* Animated fizz burst celebration */}
                    <div className="pointer-events-none absolute left-1/2 top-1/3" aria-hidden="true">
                      {CELEBRATION_BUBBLES.map((b, i) => (
                        <motion.span
                          key={i}
                          initial={{ x: 0, y: 0, scale: 0, opacity: 0.95 }}
                          animate={{ x: b.x, y: b.y, scale: 1, opacity: 0 }}
                          transition={{
                            duration: 1.1,
                            delay: b.delay,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="absolute rounded-full"
                          style={{
                            width: b.size,
                            height: b.size,
                            backgroundColor: i % 2 === 0 ? '#D7193F' : '#F2A93B',
                          }}
                        />
                      ))}
                    </div>

                    <motion.div
                      initial={{ scale: 0.5, rotate: -15 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                      className="mx-auto w-16 h-16 rounded-full theme-bg-deep text-[#FFF4E6] flex items-center justify-center"
                    >
                      <Check size={30} strokeWidth={2.5} />
                    </motion.div>

                    <h3 className="mt-6 font-display font-bold text-3xl sm:text-4xl tracking-tight text-[#1A0A0F]">
                      You&apos;re on the list, {submittedData.name.split(' ')[0]}.
                    </h3>

                    <p className="mt-3 text-base leading-relaxed text-[#1A0A0F]/76 max-w-[40ch] mx-auto">
                      We&apos;ve got <span className="font-semibold text-[#1A0A0F]">{submittedData.city}</span> noted
                      for the {activeFlavour.name} drop. Keep an eye on{' '}
                      <span className="font-semibold text-[#1A0A0F] break-all">
                        {submittedData.email}
                      </span>.
                    </p>

                    <p className="mt-5 text-xs text-[#1A0A0F]/56">
                      Demo confirmation — nothing was transmitted or saved.
                    </p>

                    <button
                      type="button"
                      onClick={handleReset}
                      className="mt-8 nav-link text-sm font-semibold theme-text-deep cursor-pointer"
                    >
                      Register another spot
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    noValidate
                    onSubmit={handleSubmit}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-6"
                  >
                    {/* Name */}
                    <div>
                      <label
                        htmlFor="launch-name"
                        className="block text-sm font-semibold text-[#1A0A0F] mb-2"
                      >
                        Your name
                      </label>
                      <input
                        id="launch-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        placeholder="e.g. Tunde Balogun"
                        value={values.name}
                        onChange={(e) => handleChange('name', e.target.value)}
                        onBlur={() => handleBlur('name')}
                        aria-invalid={Boolean(touched.name && errors.name)}
                        aria-describedby={errors.name ? 'error-name' : undefined}
                        className={`w-full px-4 py-3.5 rounded-xl bg-white border text-base text-[#1A0A0F] placeholder:text-[#1A0A0F]/38 transition-colors ${
                          touched.name && errors.name
                            ? 'border-[#B81434] focus:outline-[#B81434]'
                            : 'border-[#1A0A0F]/18 focus:border-[#7A0E2E]'
                        }`}
                      />
                      {touched.name && errors.name && (
                        <p id="error-name" role="alert" className="mt-2 text-xs font-medium text-[#B81434]">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    {/* Email */}
                    <div>
                      <label
                        htmlFor="launch-email"
                        className="block text-sm font-semibold text-[#1A0A0F] mb-2"
                      >
                        Email address
                      </label>
                      <input
                        id="launch-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="tunde@example.com"
                        value={values.email}
                        onChange={(e) => handleChange('email', e.target.value)}
                        onBlur={() => handleBlur('email')}
                        aria-invalid={Boolean(touched.email && errors.email)}
                        aria-describedby={errors.email ? 'error-email' : undefined}
                        className={`w-full px-4 py-3.5 rounded-xl bg-white border text-base text-[#1A0A0F] placeholder:text-[#1A0A0F]/38 transition-colors ${
                          touched.email && errors.email
                            ? 'border-[#B81434] focus:outline-[#B81434]'
                            : 'border-[#1A0A0F]/18 focus:border-[#7A0E2E]'
                        }`}
                      />
                      {touched.email && errors.email && (
                        <p id="error-email" role="alert" className="mt-2 text-xs font-medium text-[#B81434]">
                          {errors.email}
                        </p>
                      )}
                    </div>

                    {/* City */}
                    <div>
                      <label
                        htmlFor="launch-city"
                        className="block text-sm font-semibold text-[#1A0A0F] mb-2"
                      >
                        City in Nigeria
                      </label>
                      <input
                        id="launch-city"
                        name="city"
                        type="text"
                        list="zoreva-cities"
                        placeholder="Lagos, Abuja, Port Harcourt..."
                        value={values.city}
                        onChange={(e) => handleChange('city', e.target.value)}
                        onBlur={() => handleBlur('city')}
                        aria-invalid={Boolean(touched.city && errors.city)}
                        aria-describedby={errors.city ? 'error-city' : undefined}
                        className={`w-full px-4 py-3.5 rounded-xl bg-white border text-base text-[#1A0A0F] placeholder:text-[#1A0A0F]/38 transition-colors ${
                          touched.city && errors.city
                            ? 'border-[#B81434] focus:outline-[#B81434]'
                            : 'border-[#1A0A0F]/18 focus:border-[#7A0E2E]'
                        }`}
                      />
                      <datalist id="zoreva-cities">
                        {NIGERIAN_CITIES.map((city) => (
                          <option key={city} value={city} />
                        ))}
                      </datalist>
                      {touched.city && errors.city && (
                        <p id="error-city" role="alert" className="mt-2 text-xs font-medium text-[#B81434]">
                          {errors.city}
                        </p>
                      )}
                    </div>

                    <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <MagneticButton
                        type="submit"
                        className="w-full sm:w-auto px-8 py-4 rounded-full bg-[#1A0A0F] text-[#FFF4E6] hover:bg-[#7A0E2E] text-base min-h-[52px]"
                      >
                        Join the launch list
                        <ArrowRight size={18} strokeWidth={2.2} />
                      </MagneticButton>
                      <span className="text-xs text-[#1A0A0F]/60">
                        Favourite pick: <strong className="text-[#1A0A0F]">{activeFlavour.name}</strong>
                      </span>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
