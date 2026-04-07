export default function RatingInput({
	value,
	onChange,
}: {
	value: number | null;
	onChange: (v: number) => void;
}) {
	return (
		<div style={{ display: "inline-flex", gap: 6 }}>
			{[1, 2, 3, 4, 5].map((n) => (
				<button
					key={n}
					type="button"
					onClick={() => onChange(n)}
					style={{
						padding: "4px 8px",
						border: "1px solid #ccc",
						background: value === n ? "#ffd54d" : "white",
					}}
				>
					{n}
				</button>
			))}
		</div>
	);
}

