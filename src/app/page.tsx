"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getClinicSettings } from "@/lib/firebase/data";
import { defaultClinicSettings, isAnnouncementVisible, type ClinicSettings } from "@/lib/tripple-s/clinic-settings";

export default function Home() {
  const [clinicSettings, setClinicSettings] = useState<ClinicSettings>(defaultClinicSettings);

  useEffect(() => {
    let active = true;
    void getClinicSettings()
      .then(settings => { if (active) setClinicSettings(settings); })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  const showAnnouncement = isAnnouncementVisible(clinicSettings);

  return (
    <main className="villageEntryPage">
      {showAnnouncement && (
        <div className="villageEntryAnnouncement" role="status">
          <strong>{clinicSettings.announcement.title || "Clinic notice"}</strong>
          <span>{clinicSettings.announcement.message}</span>
        </div>
      )}

      <header className="villageEntryHeader">
        <Link href="/" className="villageEntryBrand" aria-label="Village Wellness Spa home">
          <img src="/icon.svg" alt="" />
          <span>Village <strong>WELLNESS SPA</strong></span>
        </Link>
        <span className="villageEntryLocation">THE VILLAGE · GABORONE</span>
      </header>

      <section className="villageEntryMain" aria-labelledby="village-entry-title">
        <div className="villageEntryIntro">
          <span className="villageEntryEyebrow">VILLAGE WELLNESS SPA</span>
          <h1 id="village-entry-title">Welcome.</h1>
          <p>Where would you like to go?</p>
        </div>

        <div className="villageEntryChoices">
          <section className="villageEntryChoice villageEntryCustomer">
            <div className="villageEntryChoiceIcon" aria-hidden="true">✦</div>
            <span className="villageEntryChoiceLabel">FOR CLIENTS</span>
            <h2>Your care, in one place.</h2>
            <p>Access your customer account, explore treatments and services, keep track of visits and arrange your next appointment.</p>
            <Link href="/account" className="villageEntryPrimary">Customer account <span aria-hidden="true">↗</span></Link>
            <div className="villageEntryQuickLinks" aria-label="Customer services">
              <Link href="/treatments">Explore services</Link>
              <Link href="/queue">Join walk-in queue</Link>
              <Link href="/book">Book an appointment</Link>
            </div>
          </section>

          <section className="villageEntryChoice villageEntryAdmin">
            <div className="villageEntryChoiceIcon" aria-hidden="true">▣</div>
            <span className="villageEntryChoiceLabel">PRIVATE ACCESS</span>
            <h2>Run the spa.</h2>
            <p>For the owner and authorised staff. Sign in to the standard Village Wellness Spa dashboard to manage the day-to-day operation.</p>
            <Link href="/admin" className="villageEntryAdminLink">Admin login <span aria-hidden="true">↗</span></Link>
            <small>Appointments · Treatments · Products · Clinic settings</small>
          </section>
        </div>
      </section>

      <footer className="villageEntryFooter">
        <span>© 2026 Village Wellness Spa</span>
        <span>Care, considered.</span>
      </footer>
    </main>
  );
}
