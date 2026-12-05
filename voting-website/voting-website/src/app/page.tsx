import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import VotingApp from "@/components/VotingApp";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <VotingApp />
      </main>
      <Footer />
    </>
  );
}
