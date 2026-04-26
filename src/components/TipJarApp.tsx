'use client'

import { useState } from 'react'
import {
  useAccount,
  useConnect,
  useDisconnect,
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from 'wagmi'
import { parseEther, formatEther } from 'viem'
import { contract } from '@/contract'

export default function TipJarApp() {
  const { address, isConnected } = useAccount()
  const { connect, connectors } = useConnect()
  const { disconnect } = useDisconnect()

  const [tipAmount, setTipAmount] = useState('0.001')
  const [newMinimumTip, setNewMinimumTip] = useState('0.001')
  const [txHash, setTxHash] = useState<`0x${string}` | undefined>()

  const { data: balance } = useReadContract({
    address: contract.address as `0x${string}`,
    abi: contract.abi,
    functionName: 'getBalance',
  } as any)

  const { data: minimumTip } = useReadContract({
    address: contract.address as `0x${string}`,
    abi: contract.abi,
    functionName: 'minimumTip',
  } as any)

  const { data: myTotal } = useReadContract({
    address: contract.address as `0x${string}`,
    abi: contract.abi,
    functionName: 'getTipperTotal',
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  } as any)

  const { writeContract, isPending: isWritePending } = useWriteContract()
  const { isLoading: isConfirming } = useWaitForTransactionReceipt({
    hash: txHash as any,
  })

  const formatBalance = (value: any) => {
    if (!value) return '0'
    try {
      return formatEther(value)
    } catch {
      return '0'
    }
  }

  const handleSendTip = () => {
    if (!address) {
      alert('지갑을 연결해주세요')
      return
    }
    try {
      writeContract(
        {
          address: contract.address as `0x${string}`,
          abi: contract.abi,
          functionName: 'tip',
          account: address,
          value: parseEther(tipAmount),
        } as any,
        {
          onSuccess: (hash) => {
            setTxHash(hash)
            alert('팁이 전송되었습니다!')
            setTipAmount('0.001')
          },
          onError: (error: any) => {
            console.error('팁 전송 실패:', error)
            alert('팁 전송에 실패했습니다: ' + error.message)
          },
        },
      )
    } catch (error) {
      console.error('팁 전송 오류:', error)
      alert('오류 발생: ' + (error as Error).message)
    }
  }

  const handleSetMinimumTip = () => {
    if (!address) {
      alert('지갑을 연결해주세요')
      return
    }
    try {
      writeContract(
        {
          address: contract.address as `0x${string}`,
          abi: contract.abi,
          functionName: 'setMinimumTip',
          account: address,
          args: [parseEther(newMinimumTip)],
        } as any,
        {
          onSuccess: (hash) => {
            setTxHash(hash)
            alert('최소 팁이 변경되었습니다!')
            setNewMinimumTip('0.001')
          },
          onError: (error: any) => {
            console.error('최소 팁 변경 실패:', error)
            alert('최소 팁 변경에 실패했습니다: ' + error.message)
          },
        },
      )
    } catch (error) {
      console.error('최소 팁 변경 오류:', error)
      alert('오류 발생: ' + (error as Error).message)
    }
  }

  const handleWithdraw = () => {
    if (!address) {
      alert('지갑을 연결해주세요')
      return
    }
    try {
      writeContract(
        {
          address: contract.address as `0x${string}`,
          abi: contract.abi,
          functionName: 'withdrawTips',
          account: address,
        } as any,
        {
          onSuccess: (hash) => {
            setTxHash(hash)
            alert('출금이 시작되었습니다!')
          },
          onError: (error: any) => {
            console.error('출금 실패:', error)
            alert('출금에 실패했습니다: ' + error.message)
          },
        },
      )
    } catch (error) {
      console.error('출금 오류:', error)
      alert('오류 발생: ' + (error as Error).message)
    }
  }

  return (
    <main className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-indigo-600 mb-2">💰 TipJar</h1>
          <p className="text-gray-600">스마트 컨트랙트 기반 팁 서비스</p>
        </div>

        {!isConnected ? (
          /* Wallet Not Connected */
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="mb-6">
              <p className="text-2xl text-gray-700 mb-4">
                🔐 지갑을 연결해주세요
              </p>
              <p className="text-gray-500 mb-6">
                MetaMask를 통해 Sepolia 네트워크에 연결하세요.
              </p>
            </div>
            <button
              onClick={() => {
                if (connectors && connectors.length > 0) {
                  connect({ connector: connectors[0] })
                }
              }}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-lg transition-colors duration-200 text-lg"
            >
              MetaMask 연결
            </button>
          </div>
        ) : (
          /* Wallet Connected */
          <div className="space-y-6">
            {/* Wallet Info */}
            <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-indigo-600">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-800">
                  👤 연결된 지갑
                </h2>
                <button
                  onClick={() => disconnect()}
                  className="bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded transition-colors duration-200"
                >
                  연결 해제
                </button>
              </div>
              <p className="text-gray-700 break-all font-mono text-sm bg-gray-50 p-3 rounded">
                {address}
              </p>
            </div>

            {/* Status Info */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                📊 계약 상태
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-linear-to-br from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
                  <p className="text-gray-600 text-sm mb-2">컨트랙트 잔액</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {formatBalance(balance)}
                  </p>
                  <p className="text-gray-500 text-xs">ETH</p>
                </div>
                <div className="bg-linear-to-br from-green-50 to-green-100 p-4 rounded-lg border border-green-200">
                  <p className="text-gray-600 text-sm mb-2">최소 팁 금액</p>
                  <p className="text-2xl font-bold text-green-600">
                    {formatBalance(minimumTip)}
                  </p>
                  <p className="text-gray-500 text-xs">ETH</p>
                </div>
                <div className="bg-linear-to-br from-purple-50 to-purple-100 p-4 rounded-lg border border-purple-200">
                  <p className="text-gray-600 text-sm mb-2">내 누적 팁</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {formatBalance(myTotal)}
                  </p>
                  <p className="text-gray-500 text-xs">ETH</p>
                </div>
              </div>
            </div>

            {/* Send Tip */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                💵 팁 보내기
              </h2>
              <div className="flex gap-3">
                <input
                  type="text"
                  placeholder="팁 금액 입력 (ETH)"
                  value={tipAmount}
                  onChange={(e) => setTipAmount(e.target.value)}
                  className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-indigo-500 font-mono"
                />
                <button
                  onClick={handleSendTip}
                  disabled={isWritePending || isConfirming}
                  className="bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white font-bold py-3 px-6 rounded-lg transition-colors duration-200"
                >
                  {isWritePending || isConfirming ? '전송 중...' : '전송'}
                </button>
              </div>
            </div>

            {/* Admin Functions */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                ⚙️ 관리자 기능
              </h2>
              <div className="space-y-4">
                {/* Set Minimum Tip */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    최소 팁 금액 변경
                  </label>
                  <div className="flex gap-3">
                    <input
                      type="text"
                      placeholder="새로운 최소 팁 (ETH)"
                      value={newMinimumTip}
                      onChange={(e) => setNewMinimumTip(e.target.value)}
                      className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-yellow-500 font-mono"
                    />
                    <button
                      onClick={handleSetMinimumTip}
                      disabled={isWritePending || isConfirming}
                      className="bg-yellow-500 hover:bg-yellow-600 disabled:bg-gray-400 text-white font-bold py-2 px-6 rounded-lg transition-colors duration-200"
                    >
                      {isWritePending || isConfirming ? '변경 중...' : '변경'}
                    </button>
                  </div>
                </div>

                {/* Withdraw */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    누적된 팁 출금
                  </label>
                  <button
                    onClick={handleWithdraw}
                    disabled={isWritePending || isConfirming}
                    className="w-full bg-cyan-500 hover:bg-cyan-600 disabled:bg-gray-400 text-white font-bold py-3 px-4 rounded-lg transition-colors duration-200"
                  >
                    {isWritePending || isConfirming ? '출금 중...' : '출금하기'}
                  </button>
                </div>
              </div>
            </div>

            {/* Transaction Status */}
            {(isWritePending || isConfirming) && (
              <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-4">
                <p className="text-blue-700 font-semibold">
                  ⏳ 트랜잭션 처리 중...{' '}
                  {txHash && `(${txHash.slice(0, 10)}...)`}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  )
}
