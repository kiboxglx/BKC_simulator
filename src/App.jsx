import { useState, Suspense, useRef, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, useGLTF, Environment, Html, Center } from '@react-three/drei'

// T-Shirt 3D Model Component - Versão corrigida
function TShirtModel({ color }) {
  const groupRef = useRef()
  const { scene } = useGLTF('/t-shirt.glb')
  
  // Apply color to all meshes in the model
  useEffect(() => {
    if (scene) {
      scene.traverse((child) => {
        if (child.isMesh) {
          // Create new material with the desired color
          child.material = child.material.clone()
          child.material.color.set(color)
          child.material.needsUpdate = true
        }
      })
    }
  }, [scene, color])

  return (
    <group ref={groupRef} scale={0.15} position={[0, -0.5, 0]}>
      <primitive object={scene} />
    </group>
  )
}

// Loading component
function Loader() {
  return (
    <Html center>
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-400">Carregando modelo 3D...</p>
      </div>
    </Html>
  )
}

// Error Fallback
function ErrorFallback({ error }) {
  return (
    <Html center>
      <div className="text-center p-6">
        <p className="text-red-500 mb-2">⚠️ Erro ao carregar modelo</p>
        <p className="text-gray-400 text-sm">{error?.message || 'Erro desconhecido'}</p>
      </div>
    </Html>
  )
}

// 3D Scene
function Scene({ color }) {
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 5, 5]} intensity={1} castShadow />
      <directionalLight position={[-5, 5, -5]} intensity={0.5} />
      <pointLight position={[0, 5, 0]} intensity={0.5} />
      
      <Suspense fallback={<Loader />}>
        <Center>
          <TShirtModel color={color} />
        </Center>
        <Environment preset="studio" />
      </Suspense>
      
      <OrbitControls 
        enablePan={false} 
        minPolarAngle={Math.PI / 6} 
        maxPolarAngle={Math.PI / 2}
        minDistance={4}
        maxDistance={10}
        autoRotate={false}
        dampingFactor={0.05}
        enableDamping
      />
    </>
  )
}

// Header Component
function Header() {
  return (
    <header className="px-8 py-5 flex justify-between items-center border-b border-white/10">
      <div className="text-3xl font-bold tracking-wider">
        {/* Logo removida - apenas texto */}
      </div>
      <div className="text-gray-500 text-sm">Simulador 3D</div>
    </header>
  )
}

// Color Picker Component
function ColorPicker({ colors, selected, onSelect }) {
  return (
    <div className="mb-6">
      <h3 className="text-xs uppercase tracking-widest text-gray-500 mb-4 font-semibold">Cor da Camiseta</h3>
      <div className="grid grid-cols-5 gap-3">
        {colors.map((c, i) => (
          <button
            key={i}
            onClick={() => onSelect(c)}
            className={`w-full aspect-square rounded-xl border-2 transition-all duration-200 hover:scale-110 ${
              selected === c ? 'border-white shadow-lg shadow-orange-500/30 scale-105' : 'border-transparent'
            }`}
            style={{ backgroundColor: c }}
            title={c}
          />
        ))}
      </div>
    </div>
  )
}

// Size Picker Component
function SizePicker({ sizes, selected, onSelect }) {
  return (
    <div className="mb-6">
      <h3 className="text-xs uppercase tracking-widest text-gray-500 mb-4 font-semibold">Tamanho</h3>
      <div className="grid grid-cols-4 gap-3">
        {sizes.map((s) => (
          <button
            key={s}
            onClick={() => onSelect(s)}
            className={`py-3 rounded-xl border font-semibold transition-all duration-200 ${
              selected === s 
                ? 'bg-orange-500 border-orange-500 text-black' 
                : 'border-white/20 hover:border-orange-500'
            }`}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  )
}

// Personalization Component
function Personalization({ name, setName, number, setNumber, textColor, setTextColor }) {
  const colors = ['#FFFFFF', '#000000', '#FF6B35', '#FFD700', '#00FF00']
  
  return (
    <div className="mb-6">
      <h3 className="text-xs uppercase tracking-widest text-gray-500 mb-4 font-semibold">Personalização</h3>
      
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value.toUpperCase())}
        placeholder="Seu nome"
        maxLength={15}
        className="w-full px-4 py-3 bg-gray-800 border border-white/10 rounded-xl text-white mb-3 focus:outline-none focus:border-orange-500"
      />
      
      <input
        type="text"
        value={number}
        onChange={(e) => setNumber(e.target.value.replace(/\D/g, '').slice(0, 2))}
        placeholder="00"
        maxLength={2}
        className="w-full px-4 py-3 bg-gray-800 border border-white/10 rounded-xl text-center text-2xl font-bold font-mono tracking-widest focus:outline-none focus:border-orange-500"
      />
      
      <div className="mt-4">
        <p className="text-xs text-gray-500 mb-2">Cor do texto</p>
        <div className="flex gap-3">
          {colors.map((c) => (
            <button
              key={c}
              onClick={() => setTextColor(c)}
              className={`w-10 h-10 rounded-full border-2 transition-all ${
                textColor === c ? 'border-white scale-110' : 'border-transparent'
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

// Preview Text Overlay
function PreviewText({ name, number, textColor, shirtColor }) {
  const isLightShirt = ['#FFFFFF', '#FFD700', '#FF69B4'].includes(shirtColor)
  const displayColor = isLightShirt && textColor === '#FFFFFF' ? '#000000' : textColor
  
  if (!name && !number) return null
  
  return (
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none z-10">
      <div style={{ color: displayColor }} className="font-bold text-xl tracking-wider drop-shadow-lg">
        {name}
      </div>
      {number && (
        <div style={{ color: displayColor }} className="font-bold text-4xl tracking-widest drop-shadow-lg">
          #{number}
        </div>
      )}
    </div>
  )
}

// Main App
function App() {
  const [color, setColor] = useState('#1a1a1a')
  const [size, setSize] = useState('M')
  const [name, setName] = useState('')
  const [number, setNumber] = useState('')
  const [textColor, setTextColor] = useState('#FFFFFF')
  const [error, setError] = useState(null)
  
  const colors = [
    '#1a1a1a', '#FFFFFF', '#FF6B35', '#0066CC', '#CC0000',
    '#228B22', '#FFD700', '#8B4513', '#9400D3', '#FF69B4'
  ]
  const sizes = ['P', 'M', 'G', 'GG']
  
  // Calculate price
  const basePrice = 189
  const personalizationPrice = (name || number) ? 25 : 0
  const sizePrice = size === 'GG' ? 10 : 0
  const totalPrice = basePrice + personalizationPrice + sizePrice
  
  const handleAddToCart = () => {
    alert(`✅ Produto adicionado!\n\n` +
          `📦 Modelo: Masculino\n` +
          `🎨 Cor: ${color}\n` +
          `📏 Tamanho: ${size}\n` +
          `✏️ Nome: ${name || 'Nenhum'}\n` +
          `🔢 Número: ${number || 'Nenhum'}\n\n` +
          `💰 Total: R$ ${totalPrice}`)
  }

  return (
    <div className="min-h-screen bg-dark">
      <Header />
      
      <main className="grid grid-cols-1 lg:grid-cols-3 min-h-[calc(100vh-80px)]">
        {/* 3D Preview */}
        <div className="lg:col-span-2 relative bg-gradient-to-br from-gray-900 to-black">
          <div className="absolute inset-0 opacity-20">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(255,107,53,0.3)_0%,_transparent_70%)]" />
          </div>
          
          {error ? (
            <div className="flex items-center justify-center h-full">
              <ErrorFallback error={error} />
            </div>
          ) : (
            <Canvas 
              camera={{ position: [0, 2, 10], fov: 35 }}
              style={{ background: 'transparent' }}
            >
              <Scene color={color} />
            </Canvas>
          )}
          
          <PreviewText name={name} number={number} textColor={textColor} shirtColor={color} />
          
          {/* Instructions */}
          <div className="absolute bottom-6 left-6 text-gray-500 text-sm">
            <p>🖱️ Arraste para rotacionar</p>
            <p>🔍 Scroll para zoom</p>
          </div>
        </div>
        
        {/* Controls */}
        <div className="bg-surface p-8 border-l border-white/10 overflow-y-auto">
          <h2 className="text-2xl font-bold mb-6 font-['Bebas_Neue'] tracking-wider">
            PERSONALIZE
          </h2>
          
          <ColorPicker 
            colors={colors} 
            selected={color} 
            onSelect={setColor} 
          />
          
          <SizePicker 
            sizes={sizes} 
            selected={size} 
            onSelect={setSize} 
          />
          
          <Personalization 
            name={name}
            setName={setName}
            number={number}
            setNumber={setNumber}
            textColor={textColor}
            setTextColor={setTextColor}
          />
          
          {/* Price */}
          <div className="bg-gray-800 rounded-2xl p-6 mt-8">
            <p className="text-gray-500 text-sm mb-1">Preço Final</p>
            <p className="text-5xl font-bold text-orange-500 font-['Bebas_Neue'] tracking-wider">
              R$ {totalPrice}
            </p>
            <p className="text-gray-500 text-sm mt-2">
              ou 6x de R$ {(totalPrice / 6).toFixed(2)}
            </p>
          </div>
          
          <button 
            onClick={handleAddToCart}
            className="w-full py-4 bg-orange-500 text-black font-bold text-lg uppercase tracking-widest rounded-xl mt-4 hover:bg-white transition-all duration-300 hover:scale-[1.02]"
          >
            🛒 Adicionar ao Carrinho
          </button>
        </div>
      </main>
    </div>
  )
}

export default App
