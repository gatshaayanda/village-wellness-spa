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
        setServices(items.filter(item => item.active && categoryNames.has(item.category)).slice(0, 6));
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
    <main className="villageHomeRefresh">
      {showAnnouncement && (
        <aside className="villageStoreAnnouncement" role="status">
          <strong>{clinicSettings.announcement.title || "A note from the spa"}</strong>
          <span>{clinicSettings.announcement.message}</span>
        </aside>
      )}

      <header className="villageRefreshHeader">
        <Link href="/" className="brand" aria-label="Village Wellness Spa home">
          <span className="brandMark"><img src="/icon.svg" alt="" /></span>
          <span>Village<span>WELLNESS SPA</span></span>
        </Link>
        <div className="villageHeaderActions">
          <Link href="/account" className="villageRefreshHeaderAccount">My account ↗</Link>
          <Link href="/queue" className="villageRefreshHeaderSecondary">Join the walk-in queue</Link>
        </div>
      </header>

      <div className="villageRefreshContent">
        <section className="villageRefreshHero" aria-labelledby="village-home-title">
          <div className="villageRefreshHeroImage" aria-hidden="true" />
          <div className="villageRefreshHeroCopy">
            <span className="villageRefreshEyebrow">THE VILLAGE · GABORONE</span>
            <h1 id="village-home-title">Make room<br />to <em>feel good.</em></h1>
            <p>Explore your care options, choose a service and keep your visits together in one place.</p>
            <div className="villageRefreshActions">
              <Link href="/queue" className="villageRefreshPrimary">Join the walk-in queue <span aria-hidden="true">↗</span></Link>
              <Link href="/treatments" className="villageRefreshSecondary">Explore all services</Link>
            </div>
            <span className="villageRefreshNote">Planning ahead? <Link href="/book">Book an appointment</Link> · Returning? <Link href="/account">Open your account</Link></span>
          </div>
          <span className="villageRefreshHeroTag">VILLAGE WELLNESS SPA</span>
        </section>

        <section className="villageRefreshServices" aria-labelledby="village-services-title">
          <div className="villageRefreshSectionHeading">
            <div><span className="villageRefreshEyebrow">THE SERVICE MENU</span><h2 id="village-services-title">Choose your care.</h2></div>
            <Link href="/treatments">View all services ↗</Link>
          </div>

          {loading ? (
            <div className="villageRefreshServiceEmpty"><strong>Opening the service menu…</strong><span>Loading the services currently published by the spa.</span></div>
          ) : catalogueUnavailable ? (
            <div className="villageRefreshServiceEmpty"><strong>The service menu is temporarily unavailable.</strong><span>You can still join the walk-in queue or contact the team through your visit request.</span><Link href="/queue">Continue to walk-in queue ↗</Link></div>
          ) : services.length ? (
            <>
              <div className="villageRefreshServiceGrid">
                {services.map(item => (
                  <article className="villageRefreshService" key={item.id}>
                    {item.imageUrl ? <img src={item.imageUrl} alt="" loading="lazy" /> : <span className="villageRefreshServiceMark" aria-hidden="true">✦</span>}
                    <span>
                      <strong>{item.name}</strong>
                      <small>{item.duration} · {item.category}</small>
                      <small>{item.price}</small>
                    </span>
                    <Link href={`/book?service=${encodeURIComponent(item.id)}`} aria-label={`Choose ${item.name}`}>↗</Link>
                  </article>
                ))}
              </div>
              <div className="villageRefreshCategoryLinks" aria-label="Service categories">
                {categories.map(item => <Link key={item.id} href={`/treatments?category=${encodeURIComponent(item.name)}`}>{item.name} ↗</Link>)}
              </div>
            </>
          ) : (
            <div className="villageRefreshServiceEmpty">
              <strong>The spa is preparing its published treatment menu.</strong>
              <span>Choose from the live catalogue once treatments and their confirmed prices have been published by the team.</span>
              <Link href="/queue">Ask the team about a treatment ↗</Link>
            </div>
          )}
        </section>

        <section className="villageRefreshVisit">
          <div><strong>Your visits, together.</strong><p>Keep your booking details, visit updates and account information in one place.</p></div>
          <Link href="/account">Open customer account ↗</Link>
        </section>
      </div>

      <footer className="villageCompactFooter"><span>© {new Date().getFullYear()} Village Wellness Spa</span><span>Care, considered.</span></footer>

      <Link href="/admin" className="villageBriefcaseLauncher" aria-label="Open owner Briefcase admin login" title="Owner Briefcase">
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="7" width="18" height="14" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" /></svg>
      </Link>
    </main>
  );
}
