import { useEffect } from "react";
import { Link } from "react-router";
import Button from "../components/Button";

type NotFoundPageProps = {
    message?: string;
}

const NotFoundPage = ({ message = "Questa pagina non esiste." }: NotFoundPageProps) => {

    useEffect(() => {
        document.title = "Non trovato | Palestra"
    }, [])

    return (
        <div className="flex flex-col items-center gap-6 p-8 pt-24">
            <h1 className="font-bold text-4xl">Ops!</h1>
            <p>{message}</p>
            <Link to="/">
                <Button>Torna alla lista</Button>
            </Link>
        </div>
    )
}

export default NotFoundPage
