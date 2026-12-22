// components/venues/VenueForm.jsx
// Formulaire de fiche établissement, partagé entre l'espace pro et l'admin.
// Le géocodage Mapbox (DEC-018) remplit lat/lng depuis l'adresse saisie.
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  useGeocodeAddressMutation,
  useUploadVenuePhotoMutation,
} from "../../slices/venuesApiSlice";
import Button from "../common/Button/Button";

export const VENUE_TYPES = [
  "nightclub", "club", "bar", "beach_club", "restaurant", "rooftop",
  "hotel", "resort", "festival", "concert_hall", "event_organizer",
  "booking_agency", "casino", "private_venue",
];

export const emptyVenue = {
  name: "",
  type: "club",
  description: "",
  address: "",
  city: "",
  country: "",
  latitude: "",
  longitude: "",
  coverPhoto: "",
  website: "",
  contactEmail: "",
  contactPhone: "",
  capacity: "",
  musicStyles: "",
  djGear: "",
  soundSystem: "",
  hiringActive: false,
};

export const venueToForm = (venue) => ({
  id: venue._id,
  name: venue.name || "",
  type: venue.type || "club",
  description: venue.description || "",
  address: venue.address || "",
  city: venue.city || "",
  country: venue.country || "",
  latitude: venue.location?.coordinates?.[1] ?? "",
  longitude: venue.location?.coordinates?.[0] ?? "",
  coverPhoto: venue.coverPhoto || "",
  website: venue.website || "",
  contactEmail: venue.contactEmail || "",
  contactPhone: venue.contactPhone || "",
  capacity: venue.capacity ?? "",
  musicStyles: (venue.musicStyles || []).join(", "),
  djGear: venue.djGear || "",
  soundSystem: venue.soundSystem || "",
  hiringActive: Boolean(venue.hiringActive),
  verificationStatus: venue.verificationStatus,
  isPublished: venue.isPublished,
});

const VenueForm = ({ form, setForm, onSubmit, onCancel, saving, adminFields = false }) => {
  const { t } = useTranslation();
  const [geocode, { isLoading: geocoding }] = useGeocodeAddressMutation();
  const [uploadPhoto, { isLoading: uploading }] = useUploadVenuePhotoMutation();
  const [geoInfo, setGeoInfo] = useState(null);
  const [error, setError] = useState(null);

  const set = (field) => (e) =>
    setForm({
      ...form,
      [field]: e.target.type === "checkbox" ? e.target.checked : e.target.value,
    });

  const runGeocode = async () => {
    setError(null);
    setGeoInfo(null);
    try {
      const res = await geocode({
        address: form.address,
        city: form.city,
        country: form.country,
      }).unwrap();
      setForm({ ...form, latitude: res.latitude, longitude: res.longitude });
      setGeoInfo(res.placeName);
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const onUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    const fd = new FormData();
    fd.append("image", file);
    try {
      const res = await uploadPhoto(fd).unwrap();
      setForm({ ...form, coverPhoto: res.path });
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  return (
    <form className="dl-admin-form" onSubmit={onSubmit}>
      <div className="dl-admin-form__row">
        <input
          type="text"
          placeholder={t("venues.form.name")}
          value={form.name}
          onChange={set("name")}
          required
          maxLength={120}
          style={{ flexGrow: 2 }}
        />
        <select value={form.type} onChange={set("type")}>
          {VENUE_TYPES.map((type) => (
            <option key={type} value={type}>
              {t(`venues.types.${type}`)}
            </option>
          ))}
        </select>
      </div>

      <textarea
        rows={3}
        placeholder={t("venues.form.description")}
        value={form.description}
        onChange={set("description")}
        maxLength={2000}
      />

      <div className="dl-admin-form__row">
        <input type="text" placeholder={t("venues.form.address")} value={form.address} onChange={set("address")} style={{ flexGrow: 2 }} />
        <input type="text" placeholder={t("venues.form.city")} value={form.city} onChange={set("city")} required />
        <input type="text" placeholder={t("venues.form.country")} value={form.country} onChange={set("country")} required />
      </div>

      <div className="dl-admin-form__row">
        <button type="button" className="dl-pill" onClick={runGeocode} disabled={geocoding}>
          {geocoding ? t("admin.loading") : t("venues.form.geocode")}
        </button>
        <input type="number" step="any" placeholder={t("venues.form.latitude")} value={form.latitude} onChange={set("latitude")} required />
        <input type="number" step="any" placeholder={t("venues.form.longitude")} value={form.longitude} onChange={set("longitude")} required />
      </div>
      {geoInfo && <p className="dl-auth__success">{t("venues.form.geocoded")} {geoInfo}</p>}

      <div className="dl-admin-form__row">
        <input type="url" placeholder={t("venues.form.website")} value={form.website} onChange={set("website")} />
        <input type="email" placeholder={t("venues.form.contactEmail")} value={form.contactEmail} onChange={set("contactEmail")} />
        <input type="tel" placeholder={t("venues.form.contactPhone")} value={form.contactPhone} onChange={set("contactPhone")} />
        <input type="number" min="0" placeholder={t("venues.form.capacity")} value={form.capacity} onChange={set("capacity")} style={{ maxWidth: 140 }} />
      </div>

      <input type="text" placeholder={t("venues.form.musicStyles")} value={form.musicStyles} onChange={set("musicStyles")} />

      <div className="dl-admin-form__row">
        <input type="text" placeholder={t("venues.form.djGear")} value={form.djGear} onChange={set("djGear")} />
        <input type="text" placeholder={t("venues.form.soundSystem")} value={form.soundSystem} onChange={set("soundSystem")} />
      </div>

      <label className="dl-admin-form__row" style={{ cursor: "pointer" }}>
        <input type="checkbox" checked={form.hiringActive} onChange={set("hiringActive")} style={{ width: "auto" }} />
        <span>{t("venues.form.hiringActive")}</span>
      </label>

      <div className="dl-admin-form__row">
        <label className="dl-pill" style={{ cursor: "pointer" }}>
          {uploading ? t("admin.loading") : t("venues.form.upload")}
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={onUpload} hidden />
        </label>
        {form.coverPhoto && <img src={form.coverPhoto} alt="" style={{ height: 60, borderRadius: 8 }} />}
      </div>

      {adminFields && (
        <div className="dl-admin-form__row">
          <select value={form.verificationStatus || "unverified"} onChange={set("verificationStatus")}>
            {["unverified", "pending", "verified"].map((status) => (
              <option key={status} value={status}>
                {t(`venues.verification.${status}`)}
              </option>
            ))}
          </select>
          <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
            <input type="checkbox" checked={form.isPublished !== false} onChange={set("isPublished")} style={{ width: "auto" }} />
            <span>{t("venues.form.published")}</span>
          </label>
        </div>
      )}

      {error && <p className="dl-admin-page__error">{error}</p>}

      <div className="dl-admin-form__row">
        <Button variant="primary" type="submit" disabled={saving}>
          {t("admin.articles.save")}
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          {t("admin.articles.cancel")}
        </Button>
      </div>
    </form>
  );
};

export default VenueForm;
