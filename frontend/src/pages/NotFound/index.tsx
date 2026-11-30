const NotFound = () => {
    return (
        <section className="min-h-dvh w-full bg-gray-50 flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-white border border-gray-100 rounded-2xl shadow-lg shadow-gray-200/50 p-8 sm:p-10 text-center">

                <div className="w-20 h-20 mx-auto rounded-2xl bg-purple-50 flex items-center justify-center text-purple-700 text-4xl mb-6">
                    <i className="ri-error-warning-line" />
                </div>

                <h1 className="text-7xl font-extrabold text-purple-700 tracking-tight">
                    404
                </h1>

                <h2 className="text-xl font-bold text-gray-900 mt-5">
                    Page Not Found
                </h2>

                <p className="text-sm text-gray-500 leading-6 mt-3">
                    Sorry, the page you are looking for doesn't exist or may have been moved.
                </p>

                <a
                    href="/"
                    className="w-full h-12 mt-8 flex items-center justify-center gap-2 bg-purple-700 hover:bg-purple-800 text-white text-sm font-semibold rounded-xl transition-colors"
                >
                    <i className="ri-home-4-line text-lg" />
                    Back to Home
                </a>

                {/* GO BACK */}
                <button
                    type="button"
                    onClick={() => window.history.back()}
                    className="mt-4 text-sm font-semibold text-gray-500 hover:text-purple-700 transition-colors"
                >
                    <i className="ri-arrow-left-line mr-1" />
                    Go Back
                </button>
            </div>
        </section>
    );
};

export default NotFound;
