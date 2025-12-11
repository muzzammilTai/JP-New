import Navbar from "../components/ui/Navbar";
import Footer from "../components/ui/Footer";

const MainLayout = ({ children }) => {
    return (
        <div className="min-h-screen bg-primary flex flex-col">
            <Navbar />
            <main className="flex-grow pt-20 px-4 md:px-0">
                {children}
            </main>
            <Footer />
        </div>
    );
};

export default MainLayout;
