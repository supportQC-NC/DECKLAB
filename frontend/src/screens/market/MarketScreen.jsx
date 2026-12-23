// screens/market/MarketScreen.jsx — marketplace matériel d'occasion
// (IDEA-045) : annonces entre membres, filtres, dépôt d'annonce (gratuit :
// 1 active max — règle propriétaire), gestion de mes annonces. DeckLab met
// en relation via la messagerie, ne gère PAS le paiement.
import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import {
  RiStore2Line,
  RiImageAddLine,
  RiChat3Line,
  RiMapPin2Line,
} from "react-icons/ri";
import { apiSlice } from "../../slices/apiSlice";
import { useStartConversationMutation } from "../../slices/messagesApiSlice";
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import Button from "../../components/common/Button/Button";
import ReportButton from "../../components/common/ReportButton/ReportButton";
import usePageTitle from "../../hooks/usePageTitle";
import { toast } from "../../components/common/Toaster/toast";
import "./Market.scss";

const CATEGORIES = ["decks", "mixer", "controller", "speakers", "headphones", "lighting", "vinyl", "accessories", "other"];
const CONDITIONS = ["new", "like_new", "good", "fair"];

const marketApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getListings: builder.query({
      query: (params) => ({ url: "/api/market", params }),
      providesTags: ["Listings"],
    }),
    getListing: builder.query({
      query: (id) => `/api/market/${id}`,
      providesTags: ["Listings"],
    }),
    getMyListings: builder.query({
      query: () => "/api/market/mine/list",
      providesTags: ["Listings"],
    }),
    createListing: builder.mutation({
      query: (body) => ({ url: "/api/market", method: "POST", body }),
      invalidatesTags: ["Listings"],
    }),
    updateListing: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/api/market/${id}`, method: "PUT", body }),
      invalidatesTags: ["Listings"],
    }),
    deleteListing: builder.mutation({
      query: (id) => ({ url: `/api/market/${id}`, method: "DELETE" }),
      invalidatesTags: ["Listings"],
    }),
    uploadListingPhoto: builder.mutation({
      query: (formData) => ({ url: "/api/market/upload", method: "POST", body: formData }),
    }),
  }),
  overrideExisting: false,
});
const {
  useGetListingsQuery,
  useGetListingQuery,
  useGetMyListingsQuery,
  useCreateListingMutation,
  useUpdateListingMutation,
  useDeleteListingMutation,
  useUploadListingPhotoMutation,
} = marketApi;

const Price = ({ value }) => (
  <strong className="dl-market__price">{Number(value).toLocaleString()} €</strong>
);

// ============================== LISTE ==============================
const MarketScreen = () => {
  const { t } = useTranslation();
  usePageTitle(t("market.title"));
  const { userInfo } = useSelector((state) => state.auth);
  const [tab, setTab] = useState("browse"); // browse | mine | new
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [page, setPage] = useState(1);
  const { data, isLoading } = useGetListingsQuery({ search, category, maxPrice, page });

  return (
    <div className="dl-market container">
      <header className="dl-market__head">
        <h1>
          <RiStore2Line aria-hidden="true" /> {t("market.title")}
        </h1>
        <p>{t("market.subtitle")}</p>
      </header>

      {userInfo && (
        <div className="dl-profile__tabs">
          {["browse", "mine", "new"].map((key) => (
            <button
              key={key}
              type="button"
              className={`dl-blog__filter${tab === key ? " is-active" : ""}`}
              onClick={() => setTab(key)}
            >
              {t(`market.tabs.${key}`)}
            </button>
          ))}
        </div>
      )}

      {tab === "browse" && (
        <>
          <div className="dl-admin-page__toolbar">
            <input
              type="search"
              placeholder={t("market.searchPh")}
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
            <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}>
              <option value="">{t("market.allCategories")}</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{t(`market.categories.${c}`)}</option>
              ))}
            </select>
            <input
              type="number"
              min="0"
              placeholder={t("market.maxPrice")}
              value={maxPrice}
              onChange={(e) => { setMaxPrice(e.target.value); setPage(1); }}
              style={{ maxWidth: 140 }}
            />
          </div>

          {isLoading && <WaveLoader />}
          {data && data.listings.length === 0 && (
            <p className="dl-tool__hint">{t("market.empty")}</p>
          )}
          <div className="dl-market__grid">
            {(data?.listings || []).map((listing) => (
              <Link key={listing._id} to={`/market/${listing._id}`} className="dl-market__card">
                <div
                  className="dl-market__photo"
                  style={listing.photos[0] ? { backgroundImage: `url(${listing.photos[0]})` } : undefined}
                >
                  {!listing.photos[0] && <RiStore2Line aria-hidden="true" />}
                </div>
                <div className="dl-market__body">
                  <Price value={listing.priceEur} />
                  <strong className="dl-market__name">{listing.title}</strong>
                  <span className="dl-market__meta">
                    <span className="dl-pill">{t(`market.categories.${listing.category}`)}</span>
                    <span className="dl-pill dl-pill--ok">{t(`market.conditions.${listing.condition}`)}</span>
                  </span>
                  {(listing.city || listing.country) && (
                    <span className="dl-market__place">
                      <RiMapPin2Line aria-hidden="true" />
                      {[listing.city, listing.country].filter(Boolean).join(", ")}
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
          {data && data.pages > 1 && (
            <div className="dl-admin-page__pager">
              <button disabled={page <= 1} onClick={() => setPage(page - 1)}>←</button>
              <span>{page} / {data.pages}</span>
              <button disabled={page >= data.pages} onClick={() => setPage(page + 1)}>→</button>
            </div>
          )}
          <p className="dl-tool__hint">{t("market.disclaimer")}</p>
        </>
      )}

      {tab === "mine" && <MyListings t={t} />}
      {tab === "new" && <NewListing t={t} onDone={() => setTab("mine")} />}
    </div>
  );
};

// ============================== MES ANNONCES ==============================
const MyListings = ({ t }) => {
  const { data, isLoading } = useGetMyListingsQuery();
  const [updateListing] = useUpdateListingMutation();
  const [deleteListing] = useDeleteListingMutation();
  if (isLoading) return <WaveLoader />;
  if (!data?.length) return <p className="dl-tool__hint">{t("market.noMine")}</p>;
  return (
    <div className="dl-market__mine">
      {data.map((listing) => (
        <div key={listing._id} className="dl-market__mine-row">
          <div>
            <strong>{listing.title}</strong>
            <span className="dl-market__meta">
              <Price value={listing.priceEur} />
              <span className={`dl-pill ${listing.status === "active" ? "dl-pill--ok" : ""}`}>
                {t(`market.status.${listing.status}`)}
              </span>
            </span>
          </div>
          <div className="dl-status-cell">
            <button
              type="button"
              className="dl-pill"
              onClick={() =>
                updateListing({ id: listing._id, status: listing.status === "active" ? "sold" : "active" })
              }
            >
              {listing.status === "active" ? t("market.markSold") : t("market.markActive")}
            </button>
            <button
              type="button"
              className="dl-pill dl-pill--off"
              onClick={() => {
                if (window.confirm(t("market.confirmDelete"))) deleteListing(listing._id);
              }}
            >
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

// ============================== DÉPÔT ==============================
const NewListing = ({ t, onDone }) => {
  const [createListing, { isLoading: creating }] = useCreateListingMutation();
  const [uploadPhoto, { isLoading: uploading }] = useUploadListingPhotoMutation();
  const [form, setForm] = useState({
    title: "",
    description: "",
    priceEur: "",
    category: "controller",
    condition: "good",
    city: "",
    country: "",
    photos: [],
  });
  const [error, setError] = useState(null);
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const onPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file || form.photos.length >= 4) return;
    try {
      const fd = new FormData();
      fd.append("image", file);
      const res = await uploadPhoto(fd).unwrap();
      setForm((prev) => ({ ...prev, photos: [...prev.photos, res.photo] }));
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await createListing({ ...form, priceEur: Number(form.priceEur) }).unwrap();
      toast(t("market.published"));
      onDone();
    } catch (err) {
      setError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  return (
    <form className="dl-admin-form" onSubmit={submit}>
      {error && <p className="dl-admin-page__error">{error}</p>}
      <div className="dl-admin-form__row">
        <input type="text" required maxLength={120} placeholder={t("market.form.title")} value={form.title} onChange={set("title")} style={{ flexGrow: 2 }} />
        <input type="number" required min="0" placeholder={t("market.form.price")} value={form.priceEur} onChange={set("priceEur")} style={{ maxWidth: 140 }} />
      </div>
      <div className="dl-admin-form__row">
        <select value={form.category} onChange={set("category")}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{t(`market.categories.${c}`)}</option>
          ))}
        </select>
        <select value={form.condition} onChange={set("condition")}>
          {CONDITIONS.map((c) => (
            <option key={c} value={c}>{t(`market.conditions.${c}`)}</option>
          ))}
        </select>
        <input type="text" placeholder={t("venues.form.city")} value={form.city} onChange={set("city")} />
        <input type="text" placeholder={t("venues.form.country")} value={form.country} onChange={set("country")} />
      </div>
      <textarea rows={5} required maxLength={2000} placeholder={t("market.form.description")} value={form.description} onChange={set("description")} />
      <div className="dl-tool__row">
        <label className="dl-pill" style={{ cursor: "pointer" }}>
          <RiImageAddLine aria-hidden="true" /> {uploading ? "…" : t("market.form.addPhoto", { count: form.photos.length })}
          <input type="file" hidden accept="image/jpeg,image/png,image/webp" onChange={onPhoto} disabled={form.photos.length >= 4} />
        </label>
        {form.photos.map((photo) => (
          <img key={photo} src={photo} alt="" style={{ height: 54, borderRadius: 8 }} />
        ))}
      </div>
      <p className="dl-tool__hint">{t("market.form.freeHint")}</p>
      <div>
        <Button variant="primary" type="submit" disabled={creating}>
          {t("market.form.publish")}
        </Button>
      </div>
    </form>
  );
};

// ============================== DÉTAIL ==============================
export const MarketListingScreen = () => {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const { userInfo } = useSelector((state) => state.auth);
  const { data: listing, isLoading, error } = useGetListingQuery(id);
  const [startConversation, { isLoading: contacting }] = useStartConversationMutation();
  const [photoIndex, setPhotoIndex] = useState(0);
  const [contactError, setContactError] = useState(null);
  usePageTitle(listing?.title);

  if (isLoading) return <div className="dl-market container"><WaveLoader /></div>;
  if (error || !listing) {
    return (
      <div className="dl-market container">
        <p className="dl-admin-page__error">{t("market.notFound")}</p>
        <Link to="/market">← {t("market.title")}</Link>
      </div>
    );
  }

  const isSeller = userInfo && String(userInfo._id) === String(listing.seller._id);

  const contact = async () => {
    setContactError(null);
    try {
      const conversation = await startConversation({
        userId: listing.seller._id,
        listingId: listing._id,
      }).unwrap();
      navigate(`/messages?c=${conversation._id}`);
    } catch (err) {
      setContactError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  return (
    <div className="dl-market container">
      <Link to="/market" className="dl-lesson__breadcrumb">← {t("market.title")}</Link>
      <div className="dl-market__detail">
        <div className="dl-market__gallery">
          <div
            className="dl-market__photo dl-market__photo--big"
            style={listing.photos[photoIndex] ? { backgroundImage: `url(${listing.photos[photoIndex]})` } : undefined}
          >
            {!listing.photos[photoIndex] && <RiStore2Line aria-hidden="true" />}
          </div>
          {listing.photos.length > 1 && (
            <div className="dl-market__thumbs">
              {listing.photos.map((photo, index) => (
                <button
                  key={photo}
                  type="button"
                  className={index === photoIndex ? "is-active" : ""}
                  style={{ backgroundImage: `url(${photo})` }}
                  onClick={() => setPhotoIndex(index)}
                  aria-label={`${index + 1}`}
                />
              ))}
            </div>
          )}
        </div>

        <div className="dl-market__info">
          {listing.status === "sold" && (
            <span className="dl-pill dl-pill--off">{t("market.status.sold")}</span>
          )}
          <h1>{listing.title}</h1>
          <Price value={listing.priceEur} />
          <span className="dl-market__meta">
            <span className="dl-pill">{t(`market.categories.${listing.category}`)}</span>
            <span className="dl-pill dl-pill--ok">{t(`market.conditions.${listing.condition}`)}</span>
            {(listing.city || listing.country) && (
              <span className="dl-market__place">
                <RiMapPin2Line aria-hidden="true" />
                {[listing.city, listing.country].filter(Boolean).join(", ")}
              </span>
            )}
          </span>
          <p className="dl-market__desc">{listing.description}</p>

          <div className="dl-market__seller">
            {listing.seller.isProfilePublic ? (
              <Link to={`/dj/${listing.seller._id}`}>
                <strong>{listing.seller.name}</strong>
              </Link>
            ) : (
              <strong>{listing.seller.name}</strong>
            )}
            {userInfo && !isSeller && listing.status === "active" && (
              <Button variant="primary" onClick={contact} disabled={contacting}>
                <RiChat3Line aria-hidden="true" /> {t("market.contact")}
              </Button>
            )}
            {!userInfo && (
              <Link to="/login" className="dl-pill dl-pill--violet">
                {t("market.loginToContact")}
              </Link>
            )}
          </div>
          {contactError && <p className="dl-admin-page__error">{contactError}</p>}
          <p className="dl-tool__hint">{t("market.disclaimer")}</p>
          <ReportButton targetType="user" targetId={listing.seller._id} />
        </div>
      </div>
    </div>
  );
};

export default MarketScreen;
