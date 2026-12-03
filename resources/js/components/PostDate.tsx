const formatDate = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' });

export default function PostDate({ value }: { value: string }) {
    return <time dateTime={value}>{formatDate.format(new Date(value))}</time>;
}
