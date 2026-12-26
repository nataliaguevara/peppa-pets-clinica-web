type Props = { className?: string; alt?: string };

export default function AppLogoIcon({ className, alt = "Peppa Pet's Clínica Veterinaria" }: Props) {
    return <img src="/images/peppa-pets-logo.png" alt={alt} className={className} />;
}
