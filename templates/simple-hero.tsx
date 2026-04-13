// @name: Simple Hero
// @category: hero
// @description: A minimal centered hero section with heading and CTA
// @insertMode: native

export default function SimpleHero() {
  return (
    <section className="w-full py-24 px-6 flex flex-col items-center text-center bg-white">
      <h1 className="text-5xl font-bold tracking-tight text-gray-900 mb-4">
        Build something amazing
      </h1>
      <p className="text-lg text-gray-500 max-w-lg mb-8">
        A visual page builder that makes creating beautiful websites effortless.
      </p>
      <div className="flex gap-3">
        <a href="#" className="px-6 py-3 bg-gray-900 text-white rounded-lg text-sm font-medium">
          Get Started
        </a>
        <a href="#" className="px-6 py-3 border border-gray-200 text-gray-700 rounded-lg text-sm font-medium">
          Learn More
        </a>
      </div>
    </section>
  );
}
