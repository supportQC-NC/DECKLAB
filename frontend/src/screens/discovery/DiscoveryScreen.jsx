// screens/discovery/DiscoveryScreen.jsx — annuaire Music Discovery (DEC-028).
// Liens vers des téléchargements officiellement proposés par les artistes.
import WaveLoader from "../../components/common/WaveLoader/WaveLoader";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { RiExternalLinkLine, RiUserVoiceLine, RiStarFill, RiStarLine } from "react-icons/ri";
import {
  useGetResourcesQuery,
  useToggleFollowMutation,
  useGetMyFollowsQuery,
} from "../../slices/discoveryApiSlice";
import SectionTitle from "../../components/common/SectionTitle/SectionTitle";
import "../academy/Academy.scss";
import "../blog/Blog.scss";
import "../booking/Booking.scss";

const TYPES = ["remix_pack", "mashup", "bootleg", "acapella", "scratch_tool", "sample_pack", "riser", "record_pool", "promo"];

const DiscoveryScreen = () => {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [type, setType] = useState("");
  const [search, setSearch] = useState("");
  const { data, isLoading } = useGetResourcesQuery({ page, type, search });
  const { userInfo } = useSelector((state) => state.auth);
  const { data: follows } = useGetMyFollowsQuery(undefined, { skip: !userInfo });
  const [toggleFollow] = useToggleFollowMutation();
  const isFollowing = (artist) => follows?.includes((artist || "").toLowerCase());

  return (
    <div className="dl-booking container">
      <SectionTitle
        eyebrow={t("discovery.eyebrow")}
        title={t("discovery.title")}
        desc={t("discovery.desc")}
      />

      <div className="dl-blog__filters">
        <button type="button" className={`dl-blog__filter${type === "" ? " is-active" : ""}`} onClick={() => { setType(""); setPage(1); }}>
          {t("blog.all")}
        </button>
        {TYPES.map((tp) => (
          <button key={tp} type="button" className={`dl-blog__filter${type === tp ? " is-active" : ""}`} onClick={() => { setType(tp); setPage(1); }}>
            {t(`discovery.types.${tp}`)}
          </button>
        ))}
      </div>

      <div className="dl-admin-page__toolbar" style={{ marginBottom: 24 }}>
        <input
          type="search"
          placeholder={t("discovery.search")}
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
      </div>

      {isLoading && <WaveLoader />}
      {data && data.resources.length === 0 && (
        <p className="dl-blog__empty">{t("discovery.empty")}</p>
      )}

      {data && data.resources.length > 0 && (
        <>
          <div className="dl-booking__grid">
            {data.resources.map((resource) => (
              <a
                key={resource._id}
                href={resource.url}
                target="_blank"
                rel="noreferrer noopener"
                className="dl-booking__card"
              >
                <span className="dl-blog__tag">
                  {t(`discovery.types.${resource.type}`)}
                  {resource.isFree && <> · {t("discovery.free")}</>}
                </span>
                <h2>{resource.title}</h2>
                {resource.artist && (
                  <p className="dl-booking__meta">
                    <RiUserVoiceLine aria-hidden="true" /> {resource.artist}
                    {userInfo && (
                      <button
                        type="button"
                        className="dl-pill"
                        style={{ marginLeft: 8 }}
                        title={isFollowing(resource.artist) ? t("discovery.unfollow") : t("discovery.follow")}
                        onClick={(e) => {
                          e.preventDefault();
                          toggleFollow(resource.artist);
                        }}
                      >
                        {isFollowing(resource.artist) ? <RiStarFill /> : <RiStarLine />}{" "}
                        {isFollowing(resource.artist) ? t("discovery.following") : t("discovery.follow")}
                      </button>
                    )}
                  </p>
                )}
                {resource.description && (
                  <p className="dl-booking__meta" style={{ display: "block" }}>{resource.description}</p>
                )}
                {resource.musicStyles?.length > 0 && (
                  <p className="dl-booking__styles">{resource.musicStyles.join(" · ")}</p>
                )}
                <p className="dl-booking__meta" style={{ color: "#B9A0FF" }}>
                  <RiExternalLinkLine aria-hidden="true" /> {t("discovery.official")}
                </p>
              </a>
            ))}
          </div>

          {data.pages > 1 && (
            <div className="dl-admin-page__pager" style={{ marginTop: 24 }}>
              <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>←</button>
              <span>{page} / {data.pages}</span>
              <button type="button" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)}>→</button>
            </div>
          )}
        </>
      )}

      <p className="dl-tool__hint" style={{ marginTop: 30 }}>{t("discovery.disclaimer")}</p>
    </div>
  );
};

export default DiscoveryScreen;
