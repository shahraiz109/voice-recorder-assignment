import type { Translation } from '../types';

interface TranslationListProps {
  translations: Translation[];
  onClear: () => void;
}

const TranslationList = ({ translations, onClear }: TranslationListProps) => {
  if (translations.length === 0) {
    return (
      <div className="mt-10">
        <div className="text-center py-16 px-5 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-300">
          <p className="text-gray-500 text-base">
            No translations yet. Start recording to see translations appear here!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-10">
      <div className="flex justify-between items-center mb-5 pb-4 border-b-2 border-gray-200">
        <h2 className="text-gray-800 text-2xl font-semibold">
          Translations ({translations.length})
        </h2>
        <button
          className="px-5 py-2 bg-red-500 text-white rounded-full text-sm font-medium cursor-pointer transition-all duration-200 hover:bg-red-600 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0"
          onClick={onClear}
        >
          Clear All
        </button>
      </div>
      
      <div className="flex flex-col gap-4 max-h-[500px] overflow-y-auto pr-1">
        {translations.map((translation, index) => (
          <div
            key={translation.sentenceId}
            className={`bg-white border-2 rounded-2xl p-5 transition-all duration-300 hover:border-purple-500 hover:shadow-lg relative ${
              translation.error ? 'border-red-500 bg-red-50' : 'border-gray-200'
            }`}
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold uppercase text-gray-500 tracking-wide">
                  Original:
                </span>
                <p className="text-gray-700 text-base leading-relaxed">
                  {translation.original}
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold uppercase text-gray-500 tracking-wide">
                  Translated:
                </span>
                <p className="text-purple-600 text-lg font-medium leading-relaxed">
                  {translation.translated}
                </p>
              </div>
            </div>
            {translation.error && (
              <div className="absolute top-4 right-4 px-3 py-1 bg-red-500 text-white rounded-xl text-xs font-semibold uppercase">
                Error
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default TranslationList;
