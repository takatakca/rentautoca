import { LegalLayout } from "@/components/legal/LegalLayout";

export default function Privacy() {
  return (
    <LegalLayout title="Confidentialité / Privacy / Privacidad" updated="2026-12-08">
      <p><a className="underline" href="/privacy-center">Centre de confidentialité / Privacy centre / Centro de privacidad</a></p>
      <nav aria-label="Langues / Languages / Idiomas"><a href="#fr">FR</a> · <a href="#en">EN</a> · <a href="#es">ES</a></nav>
      <section id="fr" lang="fr">
        <h2>Politique de confidentialité</h2>
        <p>Rentauto.ca traite les renseignements de compte (nom, courriel, téléphone, adresse, photo et identifiants protégés), de vérification (permis, selfie, naissance), de réservation, de paiement et de connexion pour fournir le service, prévenir la fraude et respecter ses obligations légales. Stripe traite les cartes; Rentauto ne conserve pas leurs numéros. Les communications marketing nécessitent un consentement distinct.</p>
        <p>La localisation GPS peut servir à la sécurité et à la gestion des locations. Les modalités de collecte, de durée, d'accès et d'arrêt doivent être communiquées avant activation; la présente politique ne constitue pas un consentement au suivi.</p>
        <p>Les choix relatifs aux outils facultatifs (analytique, marketing et personnalisation) sont enregistrés dans un registre de consentement avec un identifiant de visiteur pseudonyme et, si vous êtes connecté, votre identifiant de compte. Le refus et le retrait sont consignés séparément. Aucun outil facultatif ne doit être activé sans accord.</p>
        <p>Les renseignements nécessaires peuvent être transmis à l'autre partie à la location et aux fournisseurs, notamment Stripe, Supabase et les services de vérification. Le projet Supabase partagé TAKATAK est configuré en Europe occidentale; des traitements peuvent avoir lieu hors Québec et Canada. La conservation dépend des besoins opérationnels, des litiges et des obligations légales.</p>
        <p>Pour demander l'accès, la rectification, la portabilité, la suppression ou retirer un consentement, contactez Pierre Lévesque, responsable de la protection des renseignements personnels, à <a href="mailto:privacy@rentauto.ca">privacy@rentauto.ca</a>. Certaines obligations légales peuvent limiter la suppression. Vous pouvez également saisir la Commission d'accès à l'information du Québec.</p>
      </section>
      <section id="en" lang="en">
        <h2>Privacy policy</h2>
        <p>Rentauto.ca processes account information (name, email, phone, address, photo and protected credentials), verification information (licence, selfie, birth date), booking, payment and connection data to provide services, prevent fraud and meet legal obligations. Stripe processes cards; Rentauto does not store card numbers. Marketing requires separate consent.</p>
        <p>GPS location may support rental safety and management. Collection, duration, access and stopping conditions must be disclosed before activation; this policy is not consent to tracking.</p>
        <p>Choices about optional tools (analytics, marketing and personalization) are recorded in a consent ledger using a pseudonymous visitor identifier and, when you are signed in, your account identifier. Refusal and later withdrawal are recorded separately. Optional tools must remain disabled without consent.</p>
        <p>Necessary information may be shared with the rental counterparty and providers including Stripe, Supabase and verification services. The shared TAKATAK Supabase project is configured in Western Europe (EU West); providers may process information in additional jurisdictions outside Quebec and Canada. Retention depends on operational needs, disputes and legal obligations.</p>
        <p>For access, correction, portability, deletion or withdrawal of consent, contact Pierre Lévesque, privacy officer, at <a href="mailto:privacy@rentauto.ca">privacy@rentauto.ca</a>. Legal obligations may limit deletion. You may also complain to Quebec's Commission d'accès à l'information.</p>
      </section>
      <section id="es" lang="es">
        <h2>Política de privacidad</h2>
        <p>Rentauto.ca trata datos de cuenta (nombre, correo, teléfono, dirección, foto y credenciales protegidas), verificación (licencia, selfie, fecha de nacimiento), reservas, pagos y conexión para prestar servicios, prevenir fraudes y cumplir obligaciones legales. Stripe procesa las tarjetas; Rentauto no almacena sus números. El marketing requiere consentimiento separado.</p>
        <p>La ubicación GPS puede utilizarse para la seguridad y gestión del alquiler. Antes de activarla deben comunicarse las condiciones de recopilación, duración, acceso y desactivación; esta política no constituye consentimiento al seguimiento.</p>
        <p>Las decisiones sobre herramientas opcionales (analítica, marketing y personalización) se registran en un registro de consentimiento mediante un identificador seudónimo de visitante y, si ha iniciado sesión, su identificador de cuenta. El rechazo y la retirada posterior se registran por separado. Las herramientas opcionales deben permanecer desactivadas sin consentimiento.</p>
        <p>Los datos necesarios pueden compartirse con la otra parte del alquiler y proveedores como Stripe, Supabase y servicios de verificación. El proyecto compartido TAKATAK Supabase está configurado en Europa occidental; puede haber tratamiento fuera de Quebec y Canadá. La conservación depende de necesidades operativas, disputas y obligaciones legales.</p>
        <p>Para solicitar acceso, rectificación, portabilidad, eliminación o retirar el consentimiento, contacte a Pierre Lévesque, responsable de privacidad, en <a href="mailto:privacy@rentauto.ca">privacy@rentauto.ca</a>. Las obligaciones legales pueden limitar la eliminación. También puede presentar una queja ante la Commission d'accès à l'information de Quebec.</p>
      </section>
    </LegalLayout>
  );
}
