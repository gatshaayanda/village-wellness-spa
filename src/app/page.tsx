"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  getPublicServiceCategories,
  getPublicServices,
  getClinicSettings,
  type ServiceRecord,
} from "@/lib/firebase/data";
import { defaultClinicSettings, isAnnouncementVisible, type ClinicSettings } from "@/lib/tripple-s/clinic-settings";
import type { ServiceCategoryRecord } from "@/lib/tripple-s/catalog";

export default function Home() {
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [categories, setCategories] = useState<ServiceCategoryRecord[]>([]);
  const [clinicSettings, setClinicSettings] = useState<ClinicSettings>(defaultClinicSettings);
  const [loading, setLoading] = useState(true);
  const [catalogueUnavailable, setCatalogueUnavailable] = useState(false);

  useEffect(() => {
    let active = true;
    void Promise.all([getPublicServices(), getPublicServiceCategories(), getClinicSettings()])
      .then(([items, headings, settings]) => {
        if (!active) return;
        const activeCategories = headings.filter(item => item.active);
        const categoryNames = new Set(activeCategories.map(item => item.name));
        setCategories(activeCategories);
        setServices(items.filter(item => item.active && categoryNames.has(item.category)));
        setClinicSettings(settings);
      })
      .catch(() => {
        if (active) setCatalogueUnavailable(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const showAnnouncement = isAnnouncementVisible(clinicSettings);

  return (
    <main className="villageStorefrontHome">
      {showAnnouncement && (
        <aside className="villageStoreAnnouncement" role="status">
          <strong>{clinicSettings.announcement.title || "A note from the spa"}</strong>
          <span>{clinicSettings.announcement.message}</span>
        </aside>
      )}

      <header className="villageStoreHeader">
        <Link href="/" className="brand" aria-label="Village Wellness Spa home">
          <span className="brandMark"><img src="/icon.svg" alt="" /></span>
          <span>Village<span>WELLNESS SPA</span></span>
        </Link>
        <nav aria-label="Customer navigation">
          <Link href="/account">My account</Link>
        </nav>
      </header>

      <section className="villageStoreCollection" aria-labelledby="village-store-title">
        <div className="villageStoreBar">
          <div>
            <span className="villageStoreKicker">VILLAGE WELLNESS SPA · GABORONE</span>
            <h1 id="village-store-title">The Store</h1>
          </div>
          <Link href="/treatments">All services <span aria-hidden="true">↗</span></Link>
        </div>

        {loading ? (
          <div className="villageStoreState" role="status">Opening the service menu…</div>
        ) : catalogueUnavailable ? (
          <div className="villageStoreState" role="status">
            <strong>The service menu is temporarily unavailable.</strong>
            <span>You can still join the walk-in queue.</span>
          </div>
        ) : services.length ? (
          <div className="villageStoreGrid">
            {services.map((item, index) => (
              <article className="villageStoreCard" key={item.id}>
                <div className="villageStoreMedia">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} loading="lazy" />
                  ) : (
                    <div className="villageStoreMediaPlaceholder" aria-hidden="true">
                      <span>VILLAGE WELLNESS SPA</span>
                      <strong>{item.name}</strong>
                    </div>
                  )}
                </div>
                <div className="villageStoreInfo">
                  <span className="villageStoreCategory">{item.category}</span>
                  <div className="villageStoreTitle">
                    <h2>{item.name}</h2>
                    <strong>{item.price}</strong>
                  </div>
                  <p>{item.description}</p>
                  {item.assessmentNote && <p className="villageStoreAssessment">{item.assessmentNote}</p>}
                  <Link href={`/book?service=${encodeURIComponent(item.id)}`} className="villageStoreSelect">Select service <span aria-hidden="true">↗</span></Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="villageStoreState">
            <strong>The treatment menu is being prepared.</strong>
            <span>Published treatments will appear here when the spa adds their confirmed details and prices.</span>
            {categories.length > 0 && (
              <div className="villageStoreCategoryList" aria-label="Service categories">
                {categories.map(item => <span key={item.id}>{item.name}</span>)}
              </div>
            )}
            <Link href="/queue">Ask the team about a treatment ↗</Link>
          </div>
        )}
      </section>

      <section className="villageStoreActions" aria-label="Visit options">
        <Link href="/queue" className="villageStoreQueue">
          <span><small>AT THE SPA TODAY?</small><strong>Join the walk-in queue</strong></span>
          <span aria-hidden="true">↗</span>
        </Link>
        <Link href="/book" className="villageStoreBook">
          <span><small>PLANNING AHEAD?</small><strong>Book an appointment</strong></span>
          <span aria-hidden="true">↗</span>
        </Link>
      </section>

      <footer className="villageStoreFooter">
        <span>© {new Date().getFullYear()} Village Wellness Spa</span>
        <Link href="/account">Customer account ↗</Link>
      </footer>

      <Link href="/admin" className="villageBriefcaseLauncher" aria-label="Open owner Briefcase admin login" title="Owner Briefcase">
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="7" width="18" height="14" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" /></svg>
      </Link>
    </main>
  );
}
