/* Pictos ORACLEK — images réelles générées (public/img/pictos) */

/* eslint-disable @next/next/no-img-element */

type PictoProps = { size?: number; className?: string; alt?: string };

function Picto({
  file,
  size = 48,
  className,
  alt = "",
}: PictoProps & { file: string }) {
  return (
    <img
      src={`/img/pictos/${file}.png`}
      width={size}
      height={size}
      alt={alt}
      className={className}
      draggable={false}
    />
  );
}

/* ————— Genre ————— */

export function PictoFemme(props: PictoProps) {
  return <Picto file="genre_femme" alt="Femme" {...props} />;
}

export function PictoHomme(props: PictoProps) {
  return <Picto file="genre_homme" alt="Homme" {...props} />;
}

export function PictoGenreIndetermine(props: PictoProps) {
  return <Picto file="genre_indetermine" alt="Genre non renseigné" {...props} />;
}

/* ————— Cauris (états observés) ————— */

export function PictoCauriOuvert(props: PictoProps) {
  return <Picto file="cauri_ouvert" alt="Cauri, ouverture visible" {...props} />;
}

export function PictoCauriDos(props: PictoProps) {
  return <Picto file="cauri_dos" alt="Cauri, dos visible" {...props} />;
}

export function PictoCauriIndetermine(props: PictoProps) {
  return <Picto file="cauri_indetermine" alt="État à déterminer" {...props} />;
}

/* ————— Marques de noix (famille Ifá) ————— */

export function PictoMarqueSimple(props: PictoProps) {
  return <Picto file="marque_simple" alt="Une marque" {...props} />;
}

export function PictoMarqueDouble(props: PictoProps) {
  return <Picto file="marque_double" alt="Deux marques" {...props} />;
}

/* ————— Tranches d'âge ————— */

/* Même ordre que AGE_RANGES (src/lib/constants.ts) ; personnes africaines uniquement. */
export const AGE_PICTOS: Record<string, (props: PictoProps) => React.ReactNode> = {
  "Non renseigné": (props: PictoProps) => <Picto file="age_non_renseigne" alt="Âge non renseigné" {...props} />,
  "0–9": (props: PictoProps) => <Picto file="age_0_9" alt="Enfant de 0 à 9 ans" {...props} />,
  "10–19": (props: PictoProps) => <Picto file="age_10_19" alt="Adolescent de 10 à 19 ans" {...props} />,
  "20–29": (props: PictoProps) => <Picto file="age_20_29" alt="Adulte de 20 à 29 ans" {...props} />,
  "30–39": (props: PictoProps) => <Picto file="age_30_39" alt="Adulte de 30 à 39 ans" {...props} />,
  "40–49": (props: PictoProps) => <Picto file="age_40_49" alt="Adulte de 40 à 49 ans" {...props} />,
  "50–59": (props: PictoProps) => <Picto file="age_50_59" alt="Adulte de 50 à 59 ans" {...props} />,
  "60–69": (props: PictoProps) => <Picto file="age_60_69" alt="Personne de 60 à 69 ans" {...props} />,
  "70–79": (props: PictoProps) => <Picto file="age_70_79" alt="Personne de 70 à 79 ans" {...props} />,
  "80 ans et plus": (props: PictoProps) => <Picto file="age_80_plus" alt="Personne de 80 ans et plus" {...props} />,
};

export function PictoAge({ range, ...props }: PictoProps & { range: string }) {
  const Render = AGE_PICTOS[range] ?? AGE_PICTOS["Non renseigné"];
  return <Render {...props} />;
}

/* ————— Mappage des motifs oniromantiques documentés (Chester Beatty III) ————— */

export const DREAM_PICTOS: Record<string, (props: PictoProps) => React.ReactNode> = {
  se_voir_mort: (props: PictoProps) => <Picto file="reve_mort" alt="Se voir mort" {...props} />,
  grand_chat: (props: PictoProps) => <Picto file="reve_chat" alt="Grand chat" {...props} />,
  betail_maison: (props: PictoProps) => <Picto file="reve_betail" alt="Bétail à la maison" {...props} />,
  regarder_fenetre: (props: PictoProps) => <Picto file="reve_fenetre" alt="Regarder par une fenêtre" {...props} />,
  viande_ane: (props: PictoProps) => <Picto file="reve_ane" alt="Viande d'âne" {...props} />,
  pain_blanc: (props: PictoProps) => <Picto file="reve_pain" alt="Pain blanc" {...props} />,
  "visage_panthère": (props: PictoProps) => <Picto file="reve_panthere" alt="Visage de panthère" {...props} />,
  recipients_eau: (props: PictoProps) => <Picto file="reve_eau" alt="Récipients d'eau" {...props} />,
  deuil: (props: PictoProps) => <Picto file="reve_deuil" alt="Deuil" {...props} />,
  lit_en_feu: (props: PictoProps) => <Picto file="reve_lit_feu" alt="Lit en feu" {...props} />,
  visage_miroir: (props: PictoProps) => <Picto file="reve_miroir" alt="Visage dans le miroir" {...props} />,
  recevoir_harpe: (props: PictoProps) => <Picto file="reve_harpe" alt="Recevoir une harpe" {...props} />,
  dents_tomber: (props: PictoProps) => <Picto file="reve_dents" alt="Dents qui tombent" {...props} />,
  ongles_enleves: (props: PictoProps) => <Picto file="reve_ongles" alt="Ongles enlevés" {...props} />,
};
