interface PropertyImage {
    image_url: string;
    public_id: string;
}

interface SelectOption {
    v: string; // value
    l: string; // label
}

interface AddPropertyModalProps {
    isOpen: boolean;
    onClose: () => void;
    onRefresh: () => void;
}

interface SectionTitleProps {
    icon: React.ReactNode;
    title: string;
}

interface InputGroupProps {
    label: string;
    value: string | number;
    onChange: (value: string) => void;
    type?: string;
    placeholder?: string;
}

interface SelectGroupProps {
    label: string;
    value: string;
    options: (string | SelectOption)[];
    onChange: (value: string) => void;
}
interface FilterState {
  search: string;
  type: string;
  status: string;
  urgency: string;
  priceRange: string;
  areaRange: string;
}

interface FilterOption {
  label: string;
  value: string;
  icon?: React.ReactNode;
}