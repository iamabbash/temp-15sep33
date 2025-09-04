import { h } from "preact";
import { useEffect, useState } from "preact/hooks";
import { Skeleton } from "primereact/skeleton";

export const LessonPage = () => {
    const [externalUrl, setExternalUrl] = useState<string | null>(
        sessionStorage.getItem("lessonUrl") || null
    );

    useEffect(() => {
        const queryParams = new URLSearchParams(window.location.search);
        const url = queryParams.get("url");

        if (url) {
            const decodedUrl = decodeURIComponent(url);
            setExternalUrl(decodedUrl);
            sessionStorage.setItem("lessonUrl", decodedUrl); // Store in sessionStorage

            // Remove the URL parameter from the address bar
            window.history.replaceState({}, document.title, window.location.pathname);
        }
    }, []);

    return (
        <div style={{ width: "100%", height: "100vh" }}>
            {externalUrl ? (
                <iframe
                    src={externalUrl}
                    style={{ width: "100%", height: "100%", border: "none" }}
                    title="Lesson Content"
                />
            ) : (
                <Skeleton width="100%" height="90vh" />
            )}
        </div>
    );
};

export default LessonPage;