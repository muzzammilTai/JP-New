import React, { forwardRef } from 'react';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import { Calendar } from 'lucide-react';
import { format } from 'date-fns';

const CustomInput = forwardRef(({ value, onClick, placeholder }, ref) => (
    <button
        onClick={onClick}
        ref={ref}
        type="button"
        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white flex items-center justify-between hover:bg-white/10 transition-colors group"
    >
        <div className="flex items-center gap-3">
            <Calendar size={16} className="text-secondary group-hover:text-white transition-colors" />
            <span className={`text-sm tracking-wide ${value ? 'text-white' : 'text-gray-500 uppercase text-xs font-bold'}`}>
                {value || placeholder}
            </span>
        </div>
    </button>
));

const CustomDatePicker = ({ selected, onChange, placeholder, minDate }) => {
    return (
        <div className="w-full relative custom-datepicker-wrapper">
            <style>{`
                .react-datepicker {
                    font-family: 'Inter', sans-serif;
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    background-color: #000; /* Black Background */
                    border-radius: 1rem;
                    box-shadow: 0 10px 30px -10px rgba(212, 175, 55, 0.2);
                    padding: 1rem;
                }
                .react-datepicker__header {
                    background-color: #000;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                }
                .react-datepicker__current-month {
                    color: #D4AF37; /* Gold */
                    font-family: 'Playfair Display', serif;
                    font-weight: 700;
                }
                .react-datepicker__day-name {
                    color: #666;
                }
                .react-datepicker__day {
                    color: #fff;
                    border-radius: 0.5rem;
                }
                .react-datepicker__day:hover {
                    background-color: rgba(212, 175, 55, 0.2);
                    color: #fff;
                }
                .react-datepicker__day--selected, .react-datepicker__day--keyboard-selected {
                    background-color: #D4AF37 !important; /* Gold */
                    color: #000 !important;
                    font-weight: bold;
                }
                .react-datepicker__day--disabled {
                    color: #333;
                }
                .react-datepicker__triangle {
                    display: none;
                }
            `}</style>
            <DatePicker
                selected={selected}
                onChange={onChange}
                customInput={<CustomInput placeholder={placeholder} />}
                minDate={minDate}
                dateFormat="dd MMM yyyy"
                wrapperClassName="w-full"
            />
        </div>
    );
};

export default CustomDatePicker;
