import { Button } from "@/components/ui/Button";
import { Link } from "@/components/ui/Link";
import { ShowreelVideo } from "./hero/ShowreelVideo";

const formats = ["Podcasts", "Interviews", "Livestreams", "Gaming", "Education"];

/** Editorial hero: a wide statement headline, the showreel offset to the side, and a quiet format rule. */
export const HeroAgency = () => (
  <section className="c-hero-ed pt-safe-header">
    <div className="container-sm">
      <p className="c-hero-ed_eyebrow">Short-form video production agency</p>

      <div className="c-hero-ed_grid">
        <div className="c-hero-ed_lead">
          <h1 className="c-hero-ed_title">
            Your content.
            <br />
            Our editing.
            <br />
            <span className="c-hero-ed_accent">More ways to be seen.</span>
          </h1>
          <p className="c-hero-ed_copy">
            Professional short-form video editing for creators, brands and agencies. From clip selection to final delivery, we handle the production so you
            can focus on creating.
          </p>
          <div className="c-hero-ed_actions">
            <Button href="/get-in-touch">
              <span>Discuss Your Project</span>
            </Button>
            <Link href="/services" className="c-hero-ed_link">
              Explore Our Work
            </Link>
          </div>
        </div>

        <div className="c-hero-ed_media">
          <ShowreelVideo />
        </div>
      </div>

      <ul className="c-hero-ed_rule">
        {formats.map((format) => (
          <li key={format}>{format}</li>
        ))}
      </ul>
    </div>
  </section>
);
